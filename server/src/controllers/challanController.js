"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.markChallanAsPaid = exports.getChallans = exports.createChallan = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Challan_js_1 = __importDefault(require("../models/Challan.js"));
const Violation_js_1 = __importDefault(require("../models/Violation.js"));
const Vehicle_js_1 = __importDefault(require("../models/Vehicle.js"));
const User_js_1 = __importDefault(require("../models/User.js"));
// @desc    Issue a challan for a violation
// @route   POST /api/challans
// @access  Police only
const createChallan = async (req, res) => {
    try {
        const { violation, fineAmount, dueDate } = req.body;
        if (!violation || fineAmount === undefined) {
            return res.status(400).json({
                message: 'Violation ID and fine amount are required.',
            });
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(violation)) {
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
        const officer = await User_js_1.default.findById(req.user?.id);
        if (!officer || officer.role !== 'police' || !officer.isActive) {
            return res.status(403).json({
                message: 'Only active police officers can issue challans.',
            });
        }
        const existingChallan = await Challan_js_1.default.findOne({ violation });
        if (existingChallan) {
            return res.status(409).json({
                message: 'A challan has already been issued for this violation.',
            });
        }
        const violationRecord = await Violation_js_1.default.findById(violation);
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
        const vehicle = await Vehicle_js_1.default.findById(violationRecord.vehicle);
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
        const challanNumber = `CH-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const challan = await Challan_js_1.default.create({
            challanNumber,
            violation: violationRecord._id,
            vehicle: vehicle._id,
            issuedBy: officer._id,
            fineAmount: amount,
            dueDate: parsedDueDate,
        });
        violationRecord.status = 'challan_issued';
        await violationRecord.save();
        const populatedChallan = await Challan_js_1.default.findById(challan._id)
            .populate('vehicle', 'registrationNumber vehicleType make model')
            .populate('violation', 'violationType description location violationDate')
            .populate('issuedBy', 'name email');
        return res.status(201).json({
            success: true,
            message: 'Challan issued successfully.',
            challan: populatedChallan,
        });
    }
    catch (error) {
        console.error('Create challan error:', error);
        return res.status(500).json({
            message: 'Server error while issuing challan.',
        });
    }
};
exports.createChallan = createChallan;
// @desc    Get challans based on logged-in user's role
// @route   GET /api/challans
// @access  Police and normal users
const getChallans = async (req, res) => {
    try {
        let filter = {};
        if (req.user?.role === 'user') {
            const vehicles = await Vehicle_js_1.default.find({
                owner: req.user.id,
            }).select('_id');
            const vehicleIds = vehicles.map((vehicle) => vehicle._id);
            filter = { vehicle: { $in: vehicleIds } };
        }
        const challans = await Challan_js_1.default.find(filter)
            .populate('vehicle', 'registrationNumber vehicleType make model')
            .populate('violation', 'violationType description location violationDate')
            .populate('issuedBy', 'name email')
            .sort({ issuedAt: -1 });
        return res.status(200).json({
            success: true,
            count: challans.length,
            challans,
        });
    }
    catch (error) {
        console.error('Get challans error:', error);
        return res.status(500).json({
            message: 'Server error while retrieving challans.',
        });
    }
};
exports.getChallans = getChallans;
// @desc    Mark a challan as paid
// @route   PATCH /api/challans/:id/pay
// @access  Police only
const markChallanAsPaid = async (req, res) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!id || !mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid challan ID.',
            });
        }
        const challan = await Challan_js_1.default.findById(id);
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
    }
    catch (error) {
        console.error('Mark challan as paid error:', error);
        return res.status(500).json({
            message: 'Server error while updating challan payment status.',
        });
    }
};
exports.markChallanAsPaid = markChallanAsPaid;
