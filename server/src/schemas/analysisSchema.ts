import { z } from 'zod';

export const ProjectTypeSchema = z.enum([
  'website',
  'ecommerce',
  'mobile_app',
  'general_software',
  'other',
]);

export const AnalyzeRequestSchema = z.object({
  clientRequest: z
    .string()
    .transform((s) => s.trim())
    .pipe(
      z
        .string()
        .min(10, 'Please enter at least 10 characters describing the client request.')
        .max(5000, 'Client request must be 5,000 characters or fewer.')
    ),
  projectType: ProjectTypeSchema,
  consentGiven: z.boolean().default(false),
  useAI: z.boolean().default(true),
});

export type AnalyzeRequestInput = z.infer<typeof AnalyzeRequestSchema>;

/**
 * Strict schema for structured JSON returned by an external LLM provider.
 * Any deviation triggers a single retry, then deterministic fallback.
 */
export const AIExtractedRequirementSchema = z.object({
  title: z.string().min(2).max(120),
  exactQuote: z.string().max(400),
  interpretation: z.string().min(3).max(400),
  suggestedStatus: z.enum(['STATED', 'UNCLEAR', 'SUGGESTED']),
  ambiguityReason: z.string().max(300).optional(),
  category: z.string().max(60).optional(),
});

export const AIExtractionResponseSchema = z.object({
  requirements: z.array(AIExtractedRequirementSchema).min(1).max(25),
  warnings: z.array(z.string().max(250)).max(10).optional().default([]),
});

export type AIExtractionResponse = z.infer<typeof AIExtractionResponseSchema>;
