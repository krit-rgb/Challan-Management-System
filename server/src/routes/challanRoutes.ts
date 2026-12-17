import { Router } from 'express';

import {
  createChallan,
  getChallans,
  markChallanAsPaid,
} from '../controllers/challanController.js';

import {
  protect,
  authorizePolice,
} from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, authorizePolice, createChallan);
router.get('/', protect, getChallans);
router.patch('/:id/pay', protect, authorizePolice, markChallanAsPaid);

export default router;