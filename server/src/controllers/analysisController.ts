import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { AnalyzeRequestSchema } from '../schemas/analysisSchema.js';
import { GeminiAIProvider, type AIProvider } from '../services/aiProvider.js';
import { extractRequirements } from '../services/requirementExtractor.js';
import { classifyAndEnforceInvariants } from '../services/requirementClassifier.js';
import { analyzeAmbiguitiesAndConflicts } from '../services/ambiguityAnalyzer.js';
import { analyzeMissingDecisions } from '../services/gapAnalyzer.js';
import { generateClientQuestions } from '../services/questionGenerator.js';
import { buildDeliverablesChecklist } from '../services/deliverablesBuilder.js';
import type { AnalysisResult } from '../types/scope.js';

export function createAnalysisController(customProvider?: AIProvider) {
  const aiProvider = customProvider ?? new GeminiAIProvider();

  return {
    health(_req: Request, res: Response) {
      res.json({
        status: 'ok',
        aiConfigured: aiProvider.isConfigured(),
        timestamp: new Date().toISOString(),
      });
    },

    async analyze(req: Request, res: Response, next: NextFunction) {
      try {
        const parsed = AnalyzeRequestSchema.safeParse(req.body);
        if (!parsed.success) {
          const firstIssue = parsed.error.issues[0];
          res.status(400).json({
            error: firstIssue?.message ?? 'Invalid request payload.',
            details: parsed.error.issues.map((i) => ({
              field: i.path.join('.'),
              message: i.message,
            })),
          });
          return;
        }

        const { clientRequest, projectType, consentGiven, useAI } = parsed.data;

        if (useAI && !consentGiven && aiProvider.isConfigured()) {
          res.status(400).json({
            error:
              'Consent is required before sending your request to an external AI service.',
          });
          return;
        }

        const extraction = await extractRequirements(clientRequest, projectType, {
          useAI,
          consentGiven,
          aiProvider,
        });

        const requirements = classifyAndEnforceInvariants(extraction.requirements);
        const ambiguityFindings = analyzeAmbiguitiesAndConflicts(clientRequest);
        const missingDecisions = analyzeMissingDecisions(
          clientRequest,
          projectType,
          requirements
        );
        const questions = generateClientQuestions(
          requirements,
          missingDecisions,
          ambiguityFindings
        );
        const deliverables = buildDeliverablesChecklist(
          clientRequest,
          projectType,
          requirements
        );

        const result: AnalysisResult = {
          id: `scope_${crypto.randomUUID().slice(0, 10)}`,
          projectType,
          originalRequest: clientRequest,
          engineUsed: extraction.engineUsed,
          fallbackNotice: extraction.fallbackNotice,
          warnings: extraction.warnings,
          ambiguityFindings,
          requirements,
          missingDecisions,
          questions,
          deliverables,
          createdAt: new Date().toISOString(),
        };

        res.json(result);
      } catch (err) {
        next(err);
      }
    },
  };
}
