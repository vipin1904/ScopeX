import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createAnalysisRouter } from './routes/analysisRoutes.js';
import { createRound3Router } from './routes/round3Routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import type { AIProvider } from './services/aiProvider.js';
import type { ApprovalStore } from './services/approvalStore.js';

export function createApp(
  customProvider?: AIProvider,
  customApprovalStore?: ApprovalStore
) {
  const app = express();

  app.use(helmet());

  const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'x-owner-secret'],
    })
  );

  app.use(express.json({ limit: '200kb' }));

  app.use('/api', createAnalysisRouter(customProvider));
  app.use('/api', createRound3Router(customApprovalStore));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  app.use(errorHandler);

  return app;
}
