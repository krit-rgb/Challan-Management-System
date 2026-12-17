"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const vehicleSchema = new mongoose_1.Schema({
    registrationNumber: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
        set: (value) => value.replace(/\s+/g, ''),
    },
    vehicleType: {
        type: String,
        enum: [
            'motorcycle',
            'scooter',
            'car',
            'truck',
            'bus',
            'auto',
            'other',
        ],
        required: true,
    },
    make: {
        type: String,
        required: true,
        trim: true,
    },
    model: {
        type: String,
        required: true,
        trim: true,
    },
    color: {
        type: String,
        trim: true,
    },
    owner: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true,
});
// Useful for finding all vehicles belonging to a user
vehicleSchema.index({ owner: 1 });
const Vehicle = (0, mongoose_1.model)('Vehicle', vehicleSchema);
exports.default = Vehicle;
