// One-off: moves challans from the old vehicle + violation layout to the
// self-contained one, and drops the indexes that would block new challans.
// The old vehicles and violations collections are left untouched.
// Safe to run more than once.
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Challan from '../models/Challan.js';
import { normalizeRegistration } from '../utils/registration.js';

const migrate = async () => {
  try {
    await connectDB();
    const db = mongoose.connection.db!;
    const challans = db.collection('challans');

    // The old indexes must go first: the unique one on "violation" rejects a
    // second challan without a violation, including the ones being converted.
    const indexes = await challans.indexes().catch(() => []);

    for (const { name } of indexes) {
      if (name === 'violation_1' || name === 'vehicle_1_issuedAt_-1') {
        await challans.dropIndex(name);
        console.log(`Dropped old index ${name}.`);
      }
    }

    const old = await challans.find({ violation: { $exists: true } }).toArray();
    let moved = 0;

    for (const challan of old) {
      const violation = await db
        .collection('violations')
        .findOne({ _id: challan.violation });
      const vehicle = await db
        .collection('vehicles')
        .findOne({ _id: challan.vehicle });

      if (!violation || !vehicle) {
        console.warn(
          `Skipped ${challan.challanNumber}: its vehicle or violation is missing.`
        );
        continue;
      }

      const owner = await db.collection('users').findOne({ _id: vehicle.owner });

      await challans.updateOne(
        { _id: challan._id },
        {
          $set: {
            registrationNumber: normalizeRegistration(
              vehicle.registrationNumber
            ),
            vehicleType: vehicle.vehicleType,
            driverName: owner?.name ?? 'Not recorded',
            ...(owner?.phone ? { driverPhone: owner.phone } : {}),
            violationType: violation.violationType,
            location: violation.location,
            violationDate: violation.violationDate,
            ...(violation.description
              ? { description: violation.description }
              : {}),
          },
          $unset: { violation: '', vehicle: '' },
        }
      );
      moved += 1;
    }

    await Challan.createIndexes();
    console.log(`Migrated ${moved} of ${old.length} old challan(s).`);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

migrate();
