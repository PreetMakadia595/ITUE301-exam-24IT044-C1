const errorHandler = (err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
      errors: messages
    });
  }

  if (err.code === 11000) {
    const duplicateFields = err.keyValue ? Object.keys(err.keyValue).join(', ') : 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value error: ${duplicateFields} already exists.`
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'identifier'} format.`
    });
  }

  const statusCode = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error.' : err.message
  });
};

module.exports = errorHandler;
