"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_js_1 = __importDefault(require("../config/db.js"));
const User_js_1 = __importDefault(require("../models/User.js"));
const createPolice = async () => {
    try {
        const name = process.env.POLICE_NAME;
        const email = process.env.POLICE_EMAIL?.toLowerCase().trim();
        const password = process.env.POLICE_PASSWORD;
        if (!name || !email || !password) {
            throw new Error('POLICE_NAME, POLICE_EMAIL and POLICE_PASSWORD must be set in .env');
        }
        if (password.length < 8) {
            throw new Error('Police password must contain at least 8 characters.');
        }
        await (0, db_js_1.default)();
        const existingUser = await User_js_1.default.findOne({ email });
        if (existingUser) {
            throw new Error('An account with this email already exists. No account was changed.');
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const policeUser = await User_js_1.default.create({
            name,
            email,
            passwordHash,
            role: 'police',
            isActive: true,
        });
        console.log('Police account created successfully.');
        console.log('Name:', policeUser.name);
        console.log('Email:', policeUser.email);
        console.log('Role:', policeUser.role);
    }
    catch (error) {
        console.error('Police account creation failed:', error);
        process.exitCode = 1;
    }
    finally {
        const mongoose = await import('mongoose');
        await mongoose.default.disconnect();
    }
};
createPolice();
