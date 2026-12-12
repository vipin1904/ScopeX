import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createRound3Controller } from '../controllers/round3Controller.js';
import type { ApprovalStore } from '../services/approvalStore.js';

export function createRound3Router(customStore?: ApprovalStore): Router {
  const router = Router();
  const controller = createRound3Controller(customStore);

  const portalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many requests. Please wait a moment and try again.',
    },
  });

  router.post('/impact-analysis', portalLimiter, controller.impactAnalysis);
  router.post('/dod/generate', portalLimiter, controller.generateDoD);

  router.post('/approvals', portalLimiter, controller.createApproval);
  router.get('/approvals/view/:token', portalLimiter, controller.viewApproval);
  router.post(
    '/approvals/view/:token/respond',
    portalLimiter,
    controller.submitClientDecision
  );
  router.get('/approvals/:shareId/status', portalLimiter, controller.getApprovalStatus);
  router.post('/approvals/:shareId/revoke', portalLimiter, controller.revokeApproval);
  router.post('/approvals/:shareId/outdate', portalLimiter, controller.outdateApproval);

  return router;
}
