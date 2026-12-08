const express = require('express');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { cache, HUBS_CACHE_KEY } = require('../utils/cache');

const router = express.Router();

// GET /api/v1/hubs  (public, cached for 60 seconds)
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);

    if (cachedHubs !== undefined) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        source: 'cache',
        data: cachedHubs
      });
    }

    const hubs = await Hub.find().sort({ city: 1 });

    // Store in cache with a 60 second TTL.
    cache.set(HUBS_CACHE_KEY, hubs, 60);

    res.set('X-Cache', 'MISS');
    res.status(200).json({
      success: true,
      source: 'database',
      data: hubs
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/hubs/:id  (agent/admin only)
router.patch('/:id', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.city !== undefined) updates.city = req.body.city;
    if (req.body.pincode !== undefined) updates.pincode = req.body.pincode;
    if (req.body.isOperational !== undefined) updates.isOperational = req.body.isOperational;

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' });
    }

    // Invalidate the cached hub list so the next GET returns fresh data.
    cache.del(HUBS_CACHE_KEY);

    res.status(200).json({
      success: true,
      message: 'Hub updated',
      data: hub
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
