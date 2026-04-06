const { errorResponse } = require('../utils/response');

/**
 * Generic Joi validation middleware factory
 * @param {Object} schema - Joi schema
 * @param {string} source - 'body' | 'query' | 'params'
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const data = req[source];
    const context = {};

    // Pass action context for conditional validations
    if (req.params?.action) {
      context.action = req.params.action;
    }

    const { error, value } = schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
      context,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/['"]/g, ''),
      }));

      return errorResponse(res, {
        statusCode: 422,
        message: 'Validation failed',
        errors,
      });
    }

    // Replace the source with validated & sanitized data
    req[source] = value;
    next();
  };
};

module.exports = { validate };
