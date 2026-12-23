import { Router } from 'express';

import {
  createChallan,
  getChallans,
  lookupChallans,
  markChallanAsPaid,
} from '../controllers/challanController.js';

import {
  protect,
  authorizePolice,
} from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, authorizePolice, createChallan);
router.get('/', protect, authorizePolice, getChallans);

// Public: anyone can look up a vehicle's challans.
router.get('/lookup/:registrationNumber', lookupChallans);
router.patch('/:id/pay', protect, authorizePolice, markChallanAsPaid);

export default router;