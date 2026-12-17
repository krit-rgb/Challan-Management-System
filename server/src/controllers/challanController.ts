import { Request, Response } from 'express';
import mongoose from 'mongoose';

import Challan from '../models/Challan.js';
import Violation from '../models/Violation.js';
import Vehicle from '../models/Vehicle.js';
import User from '../models/User.js';

// @desc    Issue a challan for a violation
// @route   POST /api/challans
// @access  Police only
export const createChallan = async (req: Request, res: Response) => {
  try {
    const { violation, fineAmount, dueDate } = req.body;

    if (!violation || fineAmount === undefined) {
      return res.status(400).json({
        message: 'Violation ID and fine amount are required.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(violation)) {
      return res.status(400).json({
        message: 'Invalid violation ID.',
      });
    }

    const amount = Number(fineAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: 'Fine amount must be a valid positive number.',
      });
    }

    const officer = await User.findById(req.user?.id);

    if (!officer || officer.role !== 'police' || !officer.isActive) {
      return res.status(403).json({
        message: 'Only active police officers can issue challans.',
      });
    }

    const existingChallan = await Challan.findOne({ violation });

    if (existingChallan) {
      return res.status(409).json({
        message: 'A challan has already been issued for this violation.',
      });
    }

    const violationRecord = await Violation.findById(violation);

    if (!violationRecord) {
      return res.status(404).json({
        message: 'Violation not found.',
      });
    }

    if (violationRecord.status === 'challan_issued') {
      return res.status(409).json({
        message: 'A challan has already been issued for this violation.',
      });
    }

    const vehicle = await Vehicle.findById(violationRecord.vehicle);

    if (!vehicle) {
      return res.status(404).json({
        message: 'Associated vehicle not found.',
      });
    }

    const parsedDueDate = dueDate ? new Date(dueDate) : undefined;

    if (dueDate && (!parsedDueDate || Number.isNaN(parsedDueDate.getTime()))) {
      return res.status(400).json({
        message: 'Invalid due date.',
      });
    }

    if (parsedDueDate && parsedDueDate <= new Date()) {
      return res.status(400).json({
        message: 'Due date must be in the future.',
      });
    }

    const challanNumber = `CH-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const challan = await Challan.create({
      challanNumber,
      violation: violationRecord._id,
      vehicle: vehicle._id,
      issuedBy: officer._id,
      fineAmount: amount,
      dueDate: parsedDueDate,
    });

    violationRecord.status = 'challan_issued';
    await violationRecord.save();

    const populatedChallan = await Challan.findById(challan._id)
      .populate('vehicle', 'registrationNumber vehicleType make model')
      .populate('violation', 'violationType description location violationDate')
      .populate('issuedBy', 'name email');

    return res.status(201).json({
      success: true,
      message: 'Challan issued successfully.',
      challan: populatedChallan,
    });
  } catch (error) {
    console.error('Create challan error:', error);
    return res.status(500).json({
      message: 'Server error while issuing challan.',
    });
  }
};

// @desc    Get challans based on logged-in user's role
// @route   GET /api/challans
// @access  Police and normal users
export const getChallans = async (req: Request, res: Response) => {
  try {
    let filter = {};

    if (req.user?.role === 'user') {
      const vehicles = await Vehicle.find({
        owner: req.user.id,
      }).select('_id');

      const vehicleIds = vehicles.map((vehicle) => vehicle._id);

      filter = { vehicle: { $in: vehicleIds } };
    }

    const challans = await Challan.find(filter)
      .populate('vehicle', 'registrationNumber vehicleType make model')
      .populate('violation', 'violationType description location violationDate')
      .populate('issuedBy', 'name email')
      .sort({ issuedAt: -1 });

    return res.status(200).json({
      success: true,
      count: challans.length,
      challans,
    });
  } catch (error) {
    console.error('Get challans error:', error);
    return res.status(500).json({
      message: 'Server error while retrieving challans.',
    });
  }
};
// @desc    Mark a challan as paid
// @route   PATCH /api/challans/:id/pay
// @access  Police only
export const markChallanAsPaid = async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid challan ID.',
      });
    }

    const challan = await Challan.findById(id);
    if (!challan) {
      return res.status(404).json({
        message: 'Challan not found.',
      });
    }

    if (challan.paymentStatus === 'paid') {
      return res.status(400).json({
        message: 'This challan has already been marked as paid.',
      });
    }

    challan.paymentStatus = 'paid';
    challan.paidAt = new Date();

    await challan.save();

    return res.status(200).json({
      success: true,
      message: 'Challan marked as paid successfully.',
      challan,
    });
  } catch (error) {
    console.error('Mark challan as paid error:', error);

    return res.status(500).json({
      message: 'Server error while updating challan payment status.',
    });
  }
};