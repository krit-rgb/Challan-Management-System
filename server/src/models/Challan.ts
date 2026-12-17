import { Schema, model, InferSchemaType } from 'mongoose';

const challanSchema = new Schema(
  {
    challanNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    violation: {
      type: Schema.Types.ObjectId,
      ref: 'Violation',
      required: true,
      unique: true,
    },
    vehicle: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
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

challanSchema.index({ vehicle: 1, issuedAt: -1 });

export type ChallanType = InferSchemaType<typeof challanSchema>;

const Challan = model('Challan', challanSchema);

export default Challan;