"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginUser = exports.registerUser = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_js_1 = __importDefault(require("../models/User.js"));
const createToken = (userId, role) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is missing from .env');
    }
    return jsonwebtoken_1.default.sign({ userId, role }, secret, { expiresIn: '1d' });
};
// Register a normal user
const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required',
            });
        }
        if (typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).json({
                message: 'Invalid input format',
            });
        }
        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters',
            });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User_js_1.default.findOne({
            email: normalizedEmail,
        });
        if (existingUser) {
            return res.status(409).json({
                message: 'Email is already registered',
            });
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const user = await User_js_1.default.create({
            name,
            email: normalizedEmail,
            passwordHash,
            phone,
            // Public registration always creates a normal user.
            role: 'user',
        });
        const token = createToken(user._id.toString(), user.role);
        return res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({
            message: 'Server error during registration',
        });
    }
};
exports.registerUser = registerUser;
// Log in an existing user
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password) {
            return res.status(400).json({
                message: 'Email and password are required',
            });
        }
        const user = await User_js_1.default.findOne({
            email: email.trim().toLowerCase(),
        }).select('+passwordHash');
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password',
            });
        }
        if (!user.isActive) {
            return res.status(403).json({
                message: 'This account has been deactivated',
            });
        }
        const passwordMatches = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!passwordMatches) {
            return res.status(401).json({
                message: 'Invalid email or password',
            });
        }
        const token = createToken(user._id.toString(), user.role);
        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            message: 'Server error during login',
        });
    }
};
exports.loginUser = loginUser;
