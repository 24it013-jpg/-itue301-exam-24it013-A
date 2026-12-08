// Validates the parcel booking request body BEFORE hitting the database.
function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId) {
    errors.push('originHubId is required');
  }

  if (!destinationCity || String(destinationCity).trim() === '') {
    errors.push('destinationCity is required');
  }

  const weight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(weight)) {
    errors.push('weightKg is required and must be a number');
  } else if (weight < 0.1 || weight > 30) {
    errors.push('weightKg must be between 0.1 and 30');
  }

  if (serviceType && !['standard', 'express'].includes(serviceType)) {
    errors.push('serviceType must be either standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid parcel data',
      errors
    });
  }

  next();
}

module.exports = validateParcel;
