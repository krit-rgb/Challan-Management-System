"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const challanSchema = new mongoose_1.Schema({
    challanNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    violation: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Violation',
        required: true,
        unique: true,
    },
    vehicle: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true,
    },
    issuedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    fineAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid'],
        default: 'pending',
        required: true,
    },
    issuedAt: {
        type: Date,
        default: Date.now,
    },
    dueDate: {
        type: Date,
    },
    paidAt: {
        type: Date,
    },
}, { timestamps: true });
challanSchema.index({ vehicle: 1, issuedAt: -1 });
const Challan = (0, mongoose_1.model)('Challan', challanSchema);
exports.default = Challan;
