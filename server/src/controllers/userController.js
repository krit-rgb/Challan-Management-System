"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUsers = void 0;
const User_js_1 = __importDefault(require("../models/User.js"));
// @desc    Get active normal-user accounts
// @route   GET /api/users
// @access  Police only
const getUsers = async (req, res) => {
    try {
        const users = await User_js_1.default.find({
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
    }
    catch (error) {
        console.error('Get users error:', error);
        return res.status(500).json({
            message: 'Server error while retrieving users.',
        });
    }
};
exports.getUsers = getUsers;
