
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

interface TokenPayload {
  userId: string;
  role: 'police' | 'user';
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: 'police' | 'user';
      };
    }
  }
}

// Verify whether the request has a valid JWT
export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Authentication required. Please log in.',
      });
    }

    const token = authHeader.split(' ')[1];

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET is missing');
    }

    const decoded = jwt.verify(token, secret) as TokenPayload;

    // Confirm that the account still exists and is active.
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: 'Account not found or deactivated',
      });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired authentication token',
    });
  }
};

// Restrict an endpoint to police officers
export const authorizePolice = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.user?.role !== 'police') {
    return res.status(403).json({
      message: 'Access denied. Police officer privileges required.',
    });
  }

  next();
};
