const express = require('express');
const authRoutes = require('./authRoutes');
const hubRoutes = require('./hubRoutes');
const parcelRoutes = require('./parcelRoutes');

const router = express.Router();

// All API version 1 routes are mounted here.
router.use('/auth', authRoutes);
router.use('/hubs', hubRoutes);
router.use('/parcels', parcelRoutes);

module.exports = router;
