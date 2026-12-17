
import { Router } from 'express';
import {
  createVehicle,
  getVehicles,
} from '../controllers/vehicleController.js';

import {
  protect,
  authorizePolice,
} from '../middleware/authMiddleware.js';

const router = Router();

// Only police officers can register vehicles
router.post('/', protect, authorizePolice, createVehicle);

// Police see all vehicles; normal users see their own
router.get('/', protect, getVehicles);

export default router;
