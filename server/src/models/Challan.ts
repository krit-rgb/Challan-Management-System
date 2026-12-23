import { Schema, model, InferSchemaType } from 'mongoose';

export const VEHICLE_TYPES = [
  'motorcycle',
  'scooter',
  'car',
  'truck',
  'bus',
  'auto',
  'other',
];

export const VIOLATION_TYPES = [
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

// A challan is filed directly against a registration number. No vehicle or
// owner record has to exist beforehand.
const challanSchema = new Schema(
  {
    challanNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    vehicleType: {
      type: String,
      enum: VEHICLE_TYPES,
      required: true,
    },

    // Details of the person stopped. Only officers can read these.
    driverName: { type: String, required: true, trim: true, maxlength: 100 },
    driverPhone: { type: String, trim: true, maxlength: 20 },
    licenseNumber: { type: String, trim: true, maxlength: 30 },

    violationType: {
      type: String,
      enum: VIOLATION_TYPES,
      required: true,
    },
    location: { type: String, required: true, trim: true, maxlength: 200 },
    violationDate: { type: Date, required: true },
    description: { type: String, trim: true, maxlength: 1000 },

    issuedBy: {
      type: Schema.Types.ObjectId,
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
  },
  { timestamps: true }
);

challanSchema.index({ registrationNumber: 1, issuedAt: -1 });

export type ChallanType = InferSchemaType<typeof challanSchema>;

const Challan = model('Challan', challanSchema);

export default Challan;
