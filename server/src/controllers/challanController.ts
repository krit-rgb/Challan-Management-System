import { Request, Response } from 'express';
import mongoose from 'mongoose';

import Challan, {
  VEHICLE_TYPES,
  VIOLATION_TYPES,
} from '../models/Challan.js';
import { normalizePhone } from '../utils/phone.js';
import {
  isValidRegistration,
  normalizeRegistration,
} from '../utils/registration.js';

const text = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

// @desc    Issue a challan to a vehicle stopped on the road
// @route   POST /api/challans
// @access  Police only
export const createChallan = async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};

    const registrationNumber = normalizeRegistration(body.registrationNumber);
    const driverName = text(body.driverName);
    const driverPhone = normalizePhone(body.driverPhone);
    const location = text(body.location);
    const amount = Number(body.fineAmount);
    const violationDate = body.violationDate
      ? new Date(body.violationDate)
      : new Date();
    const dueDate = body.dueDate ? new Date(body.dueDate) : undefined;

    const fail = (message: string) => res.status(400).json({ message });

    if (!isValidRegistration(registrationNumber)) {
      return fail('Enter a valid vehicle number.');
    }

    if (!VEHICLE_TYPES.includes(body.vehicleType)) {
      return fail('Select a vehicle type.');
    }

    if (!driverName) {
      return fail("The driver's name is required.");
    }

    if (!driverPhone) {
      return fail('Enter a valid 10-digit mobile number.');
    }

    if (!VIOLATION_TYPES.includes(body.violationType)) {
      return fail('Select a violation type.');
    }

    if (!location) {
      return fail('Location is required.');
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return fail('Fine amount must be a valid positive number.');
    }

    if (Number.isNaN(violationDate.getTime())) {
      return fail('Invalid violation date.');
    }

    // A few minutes of slack for an officer's device clock running ahead.
    if (violationDate.getTime() > Date.now() + 5 * 60 * 1000) {
      return fail('Violation date cannot be in the future.');
    }

    if (dueDate && Number.isNaN(dueDate.getTime())) {
      return fail('Invalid due date.');
    }

    if (dueDate && dueDate <= new Date()) {
      return fail('Due date must be in the future.');
    }

    const challanNumber = `CH-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const challan = await Challan.create({
      challanNumber,
      registrationNumber,
      vehicleType: body.vehicleType,
      driverName,
      driverPhone,
      licenseNumber: text(body.licenseNumber).toUpperCase() || undefined,
      violationType: body.violationType,
      location,
      violationDate,
      description: text(body.description) || undefined,
      issuedBy: req.user?.id,
      fineAmount: amount,
      dueDate,
    });

    return res.status(201).json({
      success: true,
      message: 'Challan issued successfully.',
      challan,
    });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: error.message });
    }

    console.error('Create challan error:', error);
    return res.status(500).json({
      message: 'Server error while issuing challan.',
    });
  }
};

// @desc    List every challan
// @route   GET /api/challans
// @access  Police only
export const getChallans = async (_req: Request, res: Response) => {
  try {
    const challans = await Challan.find()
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

// @desc    Challan history of one vehicle
// @route   GET /api/challans/lookup/:registrationNumber
// @access  Public
export const lookupChallans = async (req: Request, res: Response) => {
  try {
    const registrationNumber = normalizeRegistration(
      req.params.registrationNumber
    );

    if (!isValidRegistration(registrationNumber)) {
      return res.status(400).json({ message: 'Enter a valid vehicle number.' });
    }

    // Only send what is needed to identify and pay a challan. Never add driver or officer details here.
    const challans = await Challan.find({ registrationNumber })
      .select(
        'challanNumber violationType location violationDate fineAmount paymentStatus issuedAt dueDate paidAt'
      )
      .sort({ issuedAt: -1 });

    return res.status(200).json({
      success: true,
      registrationNumber,
      count: challans.length,
      challans,
    });
  } catch (error) {
    console.error('Challan lookup error:', error);
    return res.status(500).json({
      message: 'Server error while looking up challans.',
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