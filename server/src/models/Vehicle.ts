
import { Schema, model, InferSchemaType } from 'mongoose';

const vehicleSchema = new Schema(
  {
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      set: (value: string) => value.replace(/\s+/g, ''),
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
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Useful for finding all vehicles belonging to a user
vehicleSchema.index({ owner: 1 });

export type VehicleType = InferSchemaType<typeof vehicleSchema>;

const Vehicle = model('Vehicle', vehicleSchema);

export default Vehicle;
