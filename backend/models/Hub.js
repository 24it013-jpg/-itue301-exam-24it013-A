const mongoose = require('mongoose');

// A delivery hub (branch) from which parcels are dispatched.
const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    pincode: {
      type: String,
      required: true,
      match: [/^\d{6}$/, 'Pincode must be exactly six digits']
    },
    isOperational: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hub', hubSchema);
