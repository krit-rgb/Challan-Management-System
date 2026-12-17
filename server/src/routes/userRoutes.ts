
import { Router } from 'express';

import { getUsers } from '../controllers/userController.js';
import {
  protect,
  authorizePolice,
} from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', protect, authorizePolice, getUsers);

export default router;
