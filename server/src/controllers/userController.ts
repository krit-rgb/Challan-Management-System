
import { Request, Response } from 'express';
import User from '../models/User.js';

// @desc    Get active normal-user accounts
// @route   GET /api/users
// @access  Police only
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find({
      role: 'user',
      isActive: true,
    })
      .select('name email phone')
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error('Get users error:', error);

    return res.status(500).json({
      message: 'Server error while retrieving users.',
    });
  }
};
