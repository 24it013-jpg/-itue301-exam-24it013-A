const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');

const router = express.Router();

// Generates a JWT containing the user id and role, expiring in 1 hour.
function signToken(customer) {
  return jwt.sign(
    { id: customer._id, role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

// Small helper so we never return the password hash to the client.
function publicUser(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    role: customer.role
  };
}

// Fuller profile shown on the Account page (still never includes the password).
function profileUser(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone || '',
    role: customer.role,
    createdAt: customer.createdAt
  };
}

// POST /api/v1/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'name, email and password are required'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      // Allow registering an agent so the Agent Panel can be tested.
      // Anything else defaults to the "customer" role.
      role: role === 'agent' ? 'agent' : 'customer'
    });

    const token = signToken(customer);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: publicUser(customer)
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password are required'
      });
    }

    // password has select:false, so ask for it explicitly here.
    const customer = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = signToken(customer);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: publicUser(customer)
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/auth/me  (profile of the logged-in user)
router.get('/me', authGuard, async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.user.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: profileUser(customer) });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/auth/me  (update name and/or phone)
router.patch('/me', authGuard, async (req, res, next) => {
  try {
    const { name, phone } = req.body || {};

    const customer = await Customer.findById(req.user.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ success: false, message: 'name cannot be empty' });
      }
      customer.name = String(name).trim();
    }

    if (phone !== undefined) {
      customer.phone = String(phone).trim();
    }

    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated',
      data: profileUser(customer)
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
