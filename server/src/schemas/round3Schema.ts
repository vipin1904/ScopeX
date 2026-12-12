import { z } from 'zod';
import { ProjectTypeSchema } from './analysisSchema.js';

const RequirementItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200),
  exactQuote: z.string().max(1000),
  interpretation: z.string().min(1).max(1000),
  status: z.enum(['STATED', 'UNCLEAR', 'MISSING', 'SUGGESTED']),
  approvalStatus: z.enum(['PENDING', 'APPROVED', 'REJECTED']),
  humanEdited: z.boolean(),
  ambiguityReason: z.string().max(500).optional(),
  relatedMissingDecisionId: z.string().optional(),
  evidence: z.object({
    verified: z.boolean(),
    matchType: z.enum(['exact', 'normalized', 'none']),
    reason: z.string().optional(),
    startIndex: z.number().optional(),
    endIndex: z.number().optional(),
  }),
  category: z.string().optional(),
  relatedIds: z.array(z.string()).optional(),
});

export const ChangeImpactRequestSchema = z.object({
  previous: RequirementItemSchema,
  updated: RequirementItemSchema,
  allRequirements: z.array(RequirementItemSchema).max(100),
  deliverables: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        label: z.enum([
          'Supported by client request',
          'Suggested',
          'To be confirmed',
        ]),
        completed: z.boolean(),
        relatedRequirementId: z.string().optional(),
      })
    )
    .max(100)
    .default([]),
  missingDecisions: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        category: z.string(),
        whyItMatters: z.string(),
        status: z.enum(['MISSING', 'ADDRESSED', 'DISMISSED']),
        convertedRequirementId: z.string().optional(),
      })
    )
    .max(100)
    .default([]),
  definitionOfDone: z
    .array(
      z.object({
        id: z.string(),
        requirementId: z.string(),
        requirementTitle: z.string(),
        criterion: z.string(),
        status: z.enum(['pending', 'completed']),
        approvalStatus: z.enum(['SUGGESTED', 'APPROVED']),
        humanEdited: z.boolean(),
      })
    )
    .max(200)
    .default([]),
});

export const GenerateDoDRequestSchema = z.object({
  requirements: z.array(RequirementItemSchema).max(100),
  existing: z
    .array(
      z.object({
        id: z.string(),
        requirementId: z.string(),
        requirementTitle: z.string(),
        criterion: z.string(),
        status: z.enum(['pending', 'completed']),
        approvalStatus: z.enum(['SUGGESTED', 'APPROVED']),
        humanEdited: z.boolean(),
      })
    )
    .max(200)
    .default([]),
});

export const CreateApprovalLinkSchema = z.object({
  expiresInDays: z.number().int().min(1).max(30).default(7),
  snapshot: z.object({
    projectTitle: z.string().min(1).max(200),
    projectType: ProjectTypeSchema,
    scopeVersion: z.number().int().min(1),
    originalRequest: z.string().min(1).max(5000),
    overview: z.string().min(1).max(2000),
    confirmedRequirements: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        interpretation: z.string(),
        exactQuote: z.string(),
      })
    ),
    unresolvedRequirements: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        interpretation: z.string(),
        status: z.enum(['STATED', 'UNCLEAR', 'MISSING', 'SUGGESTED']),
      })
    ),
    deliverables: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        label: z.enum([
          'Supported by client request',
          'Suggested',
          'To be confirmed',
        ]),
      })
    ),
    assumptions: z.array(z.string()).max(30),
    exclusions: z.array(z.string()).max(30),
    definitionOfDone: z.array(
      z.object({
        id: z.string(),
        requirementTitle: z.string(),
        criterion: z.string(),
        approvalStatus: z.enum(['SUGGESTED', 'APPROVED']),
      })
    ),
    openQuestions: z.array(
      z.object({
        id: z.string(),
        question: z.string(),
        priority: z.enum(['High', 'Medium', 'Low']),
      })
    ),
  }),
});

export const SubmitClientDecisionSchema = z.object({
  decision: z.enum(['APPROVED', 'CHANGES_REQUESTED']),
  clientName: z
    .string()
    .transform((s) => s.trim())
    .pipe(z.string().min(2, 'Please enter your name (at least 2 characters).').max(120)),
  clientComment: z.string().max(2000).optional(),
});
