import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createAnalysisController } from '../controllers/analysisController.js';
import type { AIProvider } from '../services/aiProvider.js';

export function createAnalysisRouter(customProvider?: AIProvider): Router {
  const router = Router();
  const controller = createAnalysisController(customProvider);

  const analyzeLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many analysis requests from this IP. Please wait a minute and try again.',
    },
  });

  router.get('/health', controller.health);
  router.post('/analyze', analyzeLimiter, controller.analyze);

  return router;
}
