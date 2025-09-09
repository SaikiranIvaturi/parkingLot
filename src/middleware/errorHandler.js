// Error handling middleware
function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  // Handle specific error types
  if (err.message.includes('already has an active parking session')) {
    return res.status(409).json({
      error: 'Conflict',
      message: 'Vehicle already has an active parking session'
    });
  }

  if (err.message.includes('No available')) {
    return res.status(404).json({
      error: 'No Available Spots',
      message: err.message
    });
  }

  if (err.message.includes('No active parking session')) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'No active parking session found for this vehicle'
    });
  }

  if (err.message.includes('UNIQUE constraint failed')) {
    return res.status(409).json({
      error: 'Conflict',
      message: 'Duplicate entry detected'
    });
  }

  // Database errors
  if (err.code && err.code.startsWith('SQLITE_')) {
    return res.status(500).json({
      error: 'Database Error',
      message: 'A database error occurred'
    });
  }

  // Validation errors (handled by Joi middleware, but just in case)
  if (err.isJoi) {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.details
    });
  }

  // Default error response
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred'
  });
}

module.exports = errorHandler;
