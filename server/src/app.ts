import express from 'express';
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

export default app;
