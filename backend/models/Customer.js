const mongoose = require('mongoose');

// Customer (also used for agents and admins through the role field).
const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    // select:false means the password hash is never returned by default
    password: {
      type: String,
      required: true,
      select: false
    },
    phone: {
      type: String,
      trim: true
    },
    role: {
      type: String,
      enum: ['customer', 'agent', 'admin'],
      default: 'customer'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
