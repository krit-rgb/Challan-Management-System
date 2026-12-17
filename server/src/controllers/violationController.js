"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getViolations = exports.createViolation = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const User_js_1 = __importDefault(require("../models/User.js"));
const Vehicle_js_1 = __importDefault(require("../models/Vehicle.js"));
const Violation_js_1 = __importDefault(require("../models/Violation.js"));
// Record a violation - police only
const createViolation = async (req, res) => {
    try {
        const { vehicle, violationType, description, location, violationDate, } = req.body;
        if (!vehicle ||
            !violationType ||
            !location ||
            !violationDate) {
            return res.status(400).json({
                message: 'Vehicle, violation type, location and violation date are required',
            });
        }
        if (!mongoose_1.default.isValidObjectId(vehicle)) {
            return res.status(400).json({
                message: 'Invalid vehicle ID',
            });
        }
        const officer = await User_js_1.default.findById(req.user?.id);
        if (!officer || officer.role !== 'police' || !officer.isActive) {
            return res.status(403).json({
                message: 'Only active police officers can record violations',
            });
        }
        const vehicleExists = await Vehicle_js_1.default.findById(vehicle);
        if (!vehicleExists) {
            return res.status(404).json({
                message: 'Vehicle not found',
            });
        }
        const validViolationTypes = [
            'over_speeding',
            'signal_jumping',
            'no_helmet',
            'no_seat_belt',
            'wrong_side_driving',
            'illegal_parking',
            'driving_without_license',
            'driving_without_insurance',
            'other',
        ];
        if (!validViolationTypes.includes(violationType)) {
            return res.status(400).json({
                message: 'Invalid violation type',
            });
        }
        if (typeof location !== 'string' || !location.trim()) {
            return res.status(400).json({
                message: 'A valid location is required',
            });
        }
        const parsedDate = new Date(violationDate);
        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                message: 'Invalid violation date',
            });
        }
        if (description !== undefined &&
            (typeof description !== 'string' || description.length > 1000)) {
            return res.status(400).json({
                message: 'Description must be text of at most 1000 characters',
            });
        }
        const violation = await Violation_js_1.default.create({
            vehicle,
            recordedBy: officer._id,
            violationType,
            description,
            location: location.trim(),
            violationDate: parsedDate,
        });
        return res.status(201).json({
            message: 'Violation recorded successfully',
            violation,
        });
    }
    catch (error) {
        console.error('Create violation error:', error);
        return res.status(500).json({
            message: 'Server error while recording violation',
        });
    }
};
exports.createViolation = createViolation;
// Retrieve violations according to the logged-in user's role
const getViolations = async (req, res) => {
    try {
        let violations;
        if (req.user?.role === 'police') {
            violations = await Violation_js_1.default.find()
                .populate('vehicle', 'registrationNumber vehicleType make model color owner')
                .populate('recordedBy', 'name email')
                .sort({ violationDate: -1 });
        }
        else {
            const userVehicles = await Vehicle_js_1.default.find({
                owner: req.user?.id,
            }).select('_id');
            const vehicleIds = userVehicles.map((vehicle) => vehicle._id);
            violations = await Violation_js_1.default.find({
                vehicle: { $in: vehicleIds },
            })
                .populate('vehicle', 'registrationNumber vehicleType make model color')
                .populate('recordedBy', 'name')
                .sort({ violationDate: -1 });
        }
        return res.status(200).json({
            count: violations.length,
            violations,
        });
    }
    catch (error) {
        console.error('Get violations error:', error);
        return res.status(500).json({
            message: 'Server error while retrieving violations',
        });
    }
};
exports.getViolations = getViolations;
