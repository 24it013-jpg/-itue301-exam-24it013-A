// Global error handler. Always registered last.
// Returns clean, structured JSON errors - never stack traces.
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  const errors = [];

  if (err.name === 'ValidationError') {
    // Mongoose schema validation failed
    statusCode = 400;
    message = 'Validation failed';
    Object.values(err.errors).forEach((e) => errors.push(e.message));
  } else if (err.code === 11000) {
    // Duplicate key (e.g. email or trackingId already exists)
    statusCode = 409;
    message = 'Duplicate value';
    Object.keys(err.keyValue || {}).forEach((key) => errors.push(`${key} already exists`));
  } else if (err.name === 'CastError') {
    // Invalid ObjectId format
    statusCode = 400;
    message = 'Invalid identifier format';
    errors.push(`${err.path} is not a valid id`);
  } else if (err.type === 'entity.parse.failed') {
    // Invalid JSON in the request body
    statusCode = 400;
    message = 'Invalid JSON body';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors.length > 0 ? { errors } : {})
  });
}

module.exports = errorHandler;
