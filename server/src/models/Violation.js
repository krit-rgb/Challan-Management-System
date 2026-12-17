"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const violationSchema = new mongoose_1.Schema({
    vehicle: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true,
    },
    recordedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    violationType: {
        type: String,
        enum: [
            'over_speeding',
            'signal_jumping',
            'no_helmet',
            'no_seat_belt',
            'wrong_side_driving',
            'illegal_parking',
            'driving_without_license',
            'driving_without_insurance',
            'other',
        ],
        required: true,
    },
    description: {
        type: String,
        trim: true,
        maxlength: 1000,
    },
    location: {
        type: String,
        required: true,
        trim: true,
    },
    violationDate: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'challan_issued'],
        default: 'pending',
    },
}, {
    timestamps: true,
});
violationSchema.index({ vehicle: 1, violationDate: -1 });
violationSchema.index({ recordedBy: 1 });
const Violation = (0, mongoose_1.model)('Violation', violationSchema);
exports.default = Violation;
