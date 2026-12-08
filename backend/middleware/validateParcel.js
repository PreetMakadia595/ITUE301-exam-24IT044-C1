const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string.'
    });
  }

  const parsedWeight = typeof weightKg === 'number' ? weightKg : Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    typeof weightKg === 'boolean' ||
    !Number.isFinite(parsedWeight)
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number.'
    });
  }

  if (serviceType !== undefined && !ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: `serviceType must be one of: ${ALLOWED_SERVICE_TYPES.join(', ')}.`
    });
  }

  return next();
};

module.exports = validateParcel;
