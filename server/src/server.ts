import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDB } from './config/db.js';
import submissionRoutes from './routes/submissionRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import adminRoutes from './routes/adminRoutes.js';
import pollRoutes from './routes/pollRoutes.js';

import streamRoutes from './routes/streamRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'Joy Tribe API is running' });
});

app.use('/api/admin', adminRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/polls', pollRoutes);
app.use('/api/stream', streamRoutes);
app.use(notFound);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();