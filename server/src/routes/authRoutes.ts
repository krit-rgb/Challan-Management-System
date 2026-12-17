import { Router } from 'express';
import {
  registerUser,
  loginUser,
} from '../controllers/authController.js';

import {
  protect,
  authorizePolice,
} from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/me', protect, (req, res) => {
  res.status(200).json({
    message: 'Authenticated successfully',
    user: req.user,
  });
});

router.get('/police-check', protect, authorizePolice, (_req, res) => {
  res.status(200).json({
    message: 'Police access granted',
  });
});

export default router;