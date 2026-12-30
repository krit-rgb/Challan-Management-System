import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import challanRoutes from './routes/challanRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/challans', challanRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Traffic Management API is running',
  });
});

// Unknown routes and unhandled errors answer in JSON like the rest of the API.
app.use((_req, res) => {
  res.status(404).json({ message: 'Not found' });
});

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error.status ?? 500;
  if (status >= 500) console.error('Unhandled error:', error);

  res.status(status).json({
    message: status < 500 ? 'Invalid request.' : 'Server error.',
  });
};

app.use(handleError);

export default app;
