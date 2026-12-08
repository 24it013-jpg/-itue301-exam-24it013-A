const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge } = require('../utils/chargeCalculator');
const { generateTrackingId } = require('../utils/trackingId');

const router = express.Router();

// The only allowed forward flow of a parcel.
const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// POST /api/v1/parcels  (logged-in customer books a parcel)
router.post('/', authGuard, validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // 1. Check the origin hub exists.
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Origin hub not found' });
    }

    // 2. Check the origin hub is operational.
    if (!hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub is not operational' });
    }

    const finalServiceType = serviceType === 'express' ? 'express' : 'standard';

    // 3. Charge is ALWAYS computed on the server. Any client value is ignored.
    const charge = calculateCharge(Number(weightKg), finalServiceType);

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity,
      weightKg: Number(weightKg),
      serviceType: finalServiceType,
      charge,
      status: 'booked'
    });

    // 4. Emit an event for the notification listener (does NOT block the response).
    const customer = await Customer.findById(req.user.id);
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'unknown'
    });

    res.status(201).json({
      success: true,
      message: 'Parcel booked successfully',
      data: parcel
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my  (logged-in customer's own parcels, newest first)
router.get('/my', authGuard, async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      count: parcels.length,
      data: parcels
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels  (agent/admin only - every parcel, for the agent dashboard)
// Supports an optional ?status= filter, e.g. /api/v1/parcels?status=booked
router.get('/', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const parcels = await Parcel.find(filter)
      .sort({ createdAt: -1 })
      .populate('customerId', 'name email')
      .populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      count: parcels.length,
      data: parcels
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel  (only the owner, only while "booked")
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    // Only the owner can cancel.
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
    }

    // Only booked parcels can be cancelled.
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    res.status(200).json({
      success: true,
      message: 'Parcel cancelled',
      data: parcel
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status  (agent/admin moves parcel to the NEXT status only)
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const { status } = req.body || {};

    if (!status) {
      return res.status(400).json({ success: false, message: 'status is required' });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    const nextIndex = STATUS_FLOW.indexOf(status);

    if (nextIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${STATUS_FLOW.join(', ')}`
      });
    }

    // Only the immediate next status is allowed (no skipping, no going back).
    if (nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${parcel.status}" to "${status}"`
      });
    }

    parcel.status = status;
    await parcel.save();

    res.status(200).json({
      success: true,
      message: 'Parcel status updated',
      data: parcel
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
