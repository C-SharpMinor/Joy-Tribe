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
import { globalApiLimiter } from './middleware/rateLimiter.js';
import { AppError } from './utils/AppError.js';
import { closeAllClients } from './utils/sseManager.js';

const app = express();
const PORT = process.env.PORT || 4500;

// Configurable proxy hop count for Render/Railway/Cloudflare so rate limits see real viewer IPs (AUDIT.md S4)
const parsedTrustProxy = Number(process.env.TRUST_PROXY_HOPS);
const trustProxyHops =
  Number.isInteger(parsedTrustProxy) && parsedTrustProxy >= 0
    ? parsedTrustProxy
    : 1;
app.set('trust proxy', trustProxyHops);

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

const isLocalDevOrigin = (origin: string): boolean => {
  return /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/i.test(
    origin
  );
};

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, uptime checks)
      if (!origin) {
        callback(null, true);
        return;
      }

      const normalized = origin.replace(/\/$/, '');

      // Fail-closed in production or unset NODE_ENV (AUDIT.md S3); only open in explicit development or local LAN dev
      if (allowedOrigins.length === 0) {
        if (
          process.env.NODE_ENV === 'development' ||
          (process.env.NODE_ENV !== 'production' && isLocalDevOrigin(normalized))
        ) {
          callback(null, true);
          return;
        }
        callback(new AppError('Not allowed by CORS', 403));
        return;
      }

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

// Global read/write safety limiter across /api (skips /api/health and SSE streams)
app.use('/api', globalApiLimiter);

// Health check returns 503 when MongoDB is disconnected so cloud load balancers route safely
app.get('/api/health', (_req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    status: isDbConnected ? 'ok' : 'degraded',
    db: isDbConnected ? 'connected' : 'disconnected',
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

const validateStartupConfig = (): void => {
  const jwtSecret = process.env.JWT_SECRET?.trim();
  if (!jwtSecret) {
    console.error('[Server] JWT_SECRET is required in environment variables');
    process.exit(1);
  }
  if (jwtSecret.length < 32) {
    console.warn(
      '[Server] Warning: JWT_SECRET is shorter than 32 characters. Use a long random secret in production.'
    );
  }
};

const startServer = async (): Promise<void> => {
  validateStartupConfig();
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(
      `Joy Tribe server listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`
    );
  });

  // Prevent reverse-proxy idle keep-alive race conditions
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  let shuttingDown = false;
  const shutdown = (signal: string): void => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[Server] ${signal} received. Closing SSE streams and server...`);
    closeAllClients();

    const forceTimer = setTimeout(() => {
      console.error('[Server] Graceful shutdown timed out after 8s; forcing exit.');
      process.exit(1);
    }, 8_000);
    forceTimer.unref();

    server.close(async () => {
      clearTimeout(forceTimer);
      await mongoose.connection.close();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (reason) => {
    console.error('[Server] Unhandled promise rejection:', reason);
  });
  process.on('uncaughtException', (err) => {
    console.error('[Server] Uncaught exception:', err);
    shutdown('uncaughtException');
  });
};

void startServer();