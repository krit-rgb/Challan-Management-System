import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import violationRoutes from './routes/violationRoutes.js'
const app = express();
import challanRoutes from './routes/challanRoutes.js';
import userRoutes from './routes/userRoutes.js';

app.use(cors());
app.use(express.json());
app.use('/api/challans', challanRoutes);
app.use('/api/users', userRoutes);

// Mount authentication routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/violations', violationRoutes) 

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Traffic Management API is running',
  });
});


export default app;