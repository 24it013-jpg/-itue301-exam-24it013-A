const mongoose = require('mongoose');

// A parcel booked by a customer.
const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub'
    },
    destinationCity: {
      type: String,
      required: true,
      trim: true
    },
    weightKg: {
      type: Number,
      required: true,
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot be more than 30 kg']
    },
    serviceType: {
      type: String,
      enum: ['standard', 'express'],
      default: 'standard'
    },
    charge: {
      type: Number,
      required: true,
      min: [0, 'Charge cannot be negative']
    },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked'
    }
  },
  { timestamps: true }
);

// Compound index so a customer's newest parcels can be fetched quickly.
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
