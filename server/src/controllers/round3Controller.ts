import type { NextFunction, Request, Response } from 'express';
import {
  ChangeImpactRequestSchema,
  CreateApprovalLinkSchema,
  GenerateDoDRequestSchema,
  SubmitClientDecisionSchema,
} from '../schemas/round3Schema.js';
import { ApprovalStore } from '../services/approvalStore.js';
import { generateDefinitionOfDone } from '../services/dodGenerator.js';
import { analyzeRequirementChange } from '../services/impactAnalyzer.js';

export function createRound3Controller(customStore?: ApprovalStore) {
  const store = customStore ?? new ApprovalStore();

  return {
    impactAnalysis(req: Request, res: Response, next: NextFunction) {
      try {
        const parsed = ChangeImpactRequestSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: parsed.error.issues[0]?.message ?? 'Invalid impact-analysis payload.',
          });
          return;
        }
        const record = analyzeRequirementChange(parsed.data);
        res.json(record);
      } catch (err) {
        next(err);
      }
    },

    generateDoD(req: Request, res: Response, next: NextFunction) {
      try {
        const parsed = GenerateDoDRequestSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: parsed.error.issues[0]?.message ?? 'Invalid DoD payload.',
          });
          return;
        }
        const criteria = generateDefinitionOfDone(
          parsed.data.requirements,
          parsed.data.existing
        );
        res.json({ criteria });
      } catch (err) {
        next(err);
      }
    },

    createApproval(req: Request, res: Response, next: NextFunction) {
      try {
        const parsed = CreateApprovalLinkSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: parsed.error.issues[0]?.message ?? 'Invalid approval link payload.',
          });
          return;
        }
        const created = store.createApprovalLink(
          parsed.data.snapshot,
          parsed.data.expiresInDays
        );
        res.status(201).json({
          shareId: created.shareId,
          token: created.rawToken,
          ownerSecret: created.ownerSecret,
          createdAt: created.createdAt,
          expiresAt: created.expiresAt,
          scopeVersion: created.scopeVersion,
        });
      } catch (err) {
        next(err);
      }
    },

    viewApproval(req: Request, res: Response, next: NextFunction) {
      try {
        const token = String(req.params.token ?? '').trim();
        if (!token || token.length < 16) {
          res.status(404).json({ error: 'Invalid or unknown approval link.' });
          return;
        }
        const view = store.getByToken(token);
        if (!view) {
          res.status(404).json({ error: 'Invalid or unknown approval link.' });
          return;
        }
        res.json(view);
      } catch (err) {
        next(err);
      }
    },

    submitClientDecision(req: Request, res: Response, next: NextFunction) {
      try {
        const token = String(req.params.token ?? '').trim();
        if (!token || token.length < 16) {
          res.status(404).json({ error: 'Invalid or unknown approval link.' });
          return;
        }
        const parsed = SubmitClientDecisionSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: parsed.error.issues[0]?.message ?? 'Invalid decision payload.',
          });
          return;
        }
        const result = store.submitDecision(token, parsed.data);
        if (!result.ok) {
          res.status(result.code).json({ error: result.error });
          return;
        }
        res.json(result.view);
      } catch (err) {
        next(err);
      }
    },

    getApprovalStatus(req: Request, res: Response, next: NextFunction) {
      try {
        const shareId = String(req.params.shareId ?? '').trim();
        const ownerSecret = req.header('x-owner-secret');
        const view = store.getStatusForDeveloper(shareId, ownerSecret);
        if (!view) {
          res.status(404).json({ error: 'Approval record not found.' });
          return;
        }
        res.json(view);
      } catch (err) {
        next(err);
      }
    },

    revokeApproval(req: Request, res: Response, next: NextFunction) {
      try {
        const shareId = String(req.params.shareId ?? '').trim();
        const ownerSecret = req.header('x-owner-secret');
        const result = store.revokeLink(shareId, ownerSecret);
        if (!result.ok) {
          res.status(result.code).json({ error: result.error });
          return;
        }
        res.json(result.view);
      } catch (err) {
        next(err);
      }
    },

    outdateApproval(req: Request, res: Response, next: NextFunction) {
      try {
        const shareId = String(req.params.shareId ?? '').trim();
        const newScopeVersion = Number(req.body?.scopeVersion);
        if (!Number.isInteger(newScopeVersion) || newScopeVersion < 1) {
          res.status(400).json({ error: 'Valid scopeVersion is required.' });
          return;
        }
        const view = store.markScopeUpdated(shareId, newScopeVersion);
        if (!view) {
          res.status(404).json({ error: 'Approval record not found.' });
          return;
        }
        res.json(view);
      } catch (err) {
        next(err);
      }
    },
  };
}
