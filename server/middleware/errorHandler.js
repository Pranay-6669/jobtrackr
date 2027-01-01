// 404 handler for unknown routes
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

// Central error handler
function errorHandler(err, req, res, next) {
  // Wrong data type, e.g. a bad ID or a bad date
  if (err.name === 'CastError') {
    const message =
      err.path === '_id' ? 'Invalid application ID' : `Invalid ${err.path}`;
    return res.status(400).json({ message });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Internal server error',
  });
}

module.exports = { notFound, errorHandler };