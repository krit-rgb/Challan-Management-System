"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getVehicles = exports.createVehicle = void 0;
const User_js_1 = __importDefault(require("../models/User.js"));
const Vehicle_js_1 = __importDefault(require("../models/Vehicle.js"));
// Register a vehicle - police only
const createVehicle = async (req, res) => {
    try {
        const { registrationNumber, vehicleType, make, model, color, owner, } = req.body;
        if (!registrationNumber ||
            !vehicleType ||
            !make ||
            !model ||
            !owner) {
            return res.status(400).json({
                message: 'Registration number, vehicle type, make, model and owner are required',
            });
        }
        const ownerUser = await User_js_1.default.findById(owner);
        if (!ownerUser || ownerUser.role !== 'user' || !ownerUser.isActive) {
            return res.status(400).json({
                message: 'A valid active normal-user account is required as vehicle owner',
            });
        }
        const normalizedRegistration = String(registrationNumber)
            .toUpperCase()
            .replace(/\s+/g, '');
        const existingVehicle = await Vehicle_js_1.default.findOne({
            registrationNumber: normalizedRegistration,
        });
        if (existingVehicle) {
            return res.status(409).json({
                message: 'A vehicle with this registration number already exists',
            });
        }
        const vehicle = await Vehicle_js_1.default.create({
            registrationNumber: normalizedRegistration,
            vehicleType,
            make,
            model,
            color,
            owner,
        });
        return res.status(201).json({
            message: 'Vehicle registered successfully',
            vehicle,
        });
    }
    catch (error) {
        console.error('Vehicle registration error:', error);
        return res.status(500).json({
            message: 'Server error while registering vehicle',
        });
    }
};
exports.createVehicle = createVehicle;
// Retrieve vehicles according to the logged-in user's role
const getVehicles = async (req, res) => {
    try {
        let vehicles;
        if (req.user?.role === 'police') {
            vehicles = await Vehicle_js_1.default.find()
                .populate('owner', 'name email phone')
                .sort({ createdAt: -1 });
        }
        else {
            vehicles = await Vehicle_js_1.default.find({
                owner: req.user?.id,
            }).sort({ createdAt: -1 });
        }
        return res.status(200).json({
            count: vehicles.length,
            vehicles,
        });
    }
    catch (error) {
        console.error('Get vehicles error:', error);
        return res.status(500).json({
            message: 'Server error while retrieving vehicles',
        });
    }
};
exports.getVehicles = getVehicles;
