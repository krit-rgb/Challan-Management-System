
import { Router } from 'express';
import {
  createViolation,
  getViolations,
} from '../controllers/violationController.js';

import {
  protect,
  authorizePolice,
} from '../middleware/authMiddleware.js';

const router = Router();

// Police officers can record violations
router.post('/', protect, authorizePolice, createViolation);

// Police see all violations; users see violations for their own vehicles
router.get('/', protect, getViolations);

export default router;
