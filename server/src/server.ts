import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import submissionRoutes from './routes/submissionRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import pollRoutes from './routes/pollRoutes.js';
import streamRoutes from './routes/streamRoutes.js';
import { getLiveStatus } from './controllers/liveStatusController.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { AppError } from './utils/AppError.js';
import { closeAllClients } from './utils/sseManager.js';

const app = express();
const PORT = process.env.PORT || 4500;

// Required behind cloud reverse proxies so express-rate-limit sees real viewer IPs
app.set('trust proxy', 1);

// Allow cross-origin fetch & SSE responses when frontend and backend live on separate domains
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, uptime checks)
      if (!origin) {
        callback(null, true);
        return;
      }

      // In local development, allow any origin if CORS_ORIGIN is unset
      if (allowedOrigins.length === 0 && process.env.NODE_ENV !== 'production') {
        callback(null, true);
        return;
      }

      const normalized = origin.replace(/\/$/, '');
      if (allowedOrigins.includes(normalized)) {
        callback(null, true);
        return;
      }

      callback(new AppError('Not allowed by CORS', 403));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '16kb' }));

// Health check for hosting platforms & live verification
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

app.get('/api/live-status', getLiveStatus);

app.use('/api/submissions', submissionRoutes);
app.use('/api/polls', pollRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stream', streamRoutes);

app.use(notFound);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(
      `Joy Tribe server listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`
    );
  });

  const shutdown = (signal: string): void => {
    console.log(`[Server] ${signal} received. Closing SSE streams and server...`);
    closeAllClients();
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

void startServer();