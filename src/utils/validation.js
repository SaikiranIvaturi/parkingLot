const Joi = require('joi');

// Vehicle types enum
const VEHICLE_TYPES = ['MOTORCYCLE', 'CAR', 'BUS'];

// Validation schemas
const schemas = {
  // Vehicle entry validation
  vehicleEntry: Joi.object({
    licensePlate: Joi.string()
      .pattern(/^[A-Z0-9-]+$/)
      .min(3)
      .max(10)
      .required()
      .messages({
        'string.pattern.base': 'License plate must contain only uppercase letters, numbers, and hyphens',
        'string.min': 'License plate must be at least 3 characters long',
        'string.max': 'License plate must not exceed 10 characters'
      }),
    vehicleType: Joi.string()
      .valid(...VEHICLE_TYPES)
      .required()
      .messages({
        'any.only': `Vehicle type must be one of: ${VEHICLE_TYPES.join(', ')}`
      })
  }),

  // Vehicle exit validation
  vehicleExit: Joi.object({
    licensePlate: Joi.string()
      .pattern(/^[A-Z0-9-]+$/)
      .min(3)
      .max(10)
      .required()
      .messages({
        'string.pattern.base': 'License plate must contain only uppercase letters, numbers, and hyphens',
        'string.min': 'License plate must be at least 3 characters long',
        'string.max': 'License plate must not exceed 10 characters'
      })
  }),

  // Parking status query validation
  statusQuery: Joi.object({
    floor: Joi.number().integer().min(1).max(10).optional(),
    vehicleType: Joi.string().valid(...VEHICLE_TYPES).optional()
  }),

  // History query validation
  historyQuery: Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(50),
    vehicleType: Joi.string().valid(...VEHICLE_TYPES).optional(),
    licensePlate: Joi.string().pattern(/^[A-Z0-9-]+$/).optional()
  })
};

// Validation middleware factory
function validateRequest(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        error: 'Validation failed',
        details: errorDetails
      });
    }

    req.validatedData = value;
    next();
  };
}

// Query validation middleware factory
function validateQuery(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        error: 'Query validation failed',
        details: errorDetails
      });
    }

    req.validatedQuery = value;
    next();
  };
}

// Utility functions
function sanitizeLicensePlate(licensePlate) {
  return licensePlate.toUpperCase().trim();
}

function isValidVehicleType(vehicleType) {
  return VEHICLE_TYPES.includes(vehicleType.toUpperCase());
}

module.exports = {
  schemas,
  validateRequest,
  validateQuery,
  sanitizeLicensePlate,
  isValidVehicleType,
  VEHICLE_TYPES
};
