"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizePolice = exports.protect = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_js_1 = __importDefault(require("../models/User.js"));
// Verify whether the request has a valid JWT
const protect = async (req, res, next) => {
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
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        // Confirm that the account still exists and is active.
        const user = await User_js_1.default.findById(decoded.userId);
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
    }
    catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired authentication token',
        });
    }
};
exports.protect = protect;
// Restrict an endpoint to police officers
const authorizePolice = (req, res, next) => {
    if (req.user?.role !== 'police') {
        return res.status(403).json({
            message: 'Access denied. Police officer privileges required.',
        });
    }
    next();
};
exports.authorizePolice = authorizePolice;
