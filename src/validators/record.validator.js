const Joi = require('joi');

const createRecordSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Amount must be a positive number',
    'any.required': 'Amount is required',
  }),
  type: Joi.string().valid('INCOME', 'EXPENSE').required().messages({
    'any.only': 'Type must be either INCOME or EXPENSE',
    'any.required': 'Type is required',
  }),
  category: Joi.string().trim().min(1).max(100).required().messages({
    'string.min': 'Category cannot be empty',
    'string.max': 'Category cannot exceed 100 characters',
    'any.required': 'Category is required',
  }),
  notes: Joi.string().trim().max(1000).allow('', null).optional(),
  date: Joi.date().iso().required().messages({
    'date.format': 'Date must be a valid ISO date (YYYY-MM-DD)',
    'any.required': 'Date is required',
  }),
});

const updateRecordSchema = Joi.object({
  amount: Joi.number().positive().precision(2),
  type: Joi.string().valid('INCOME', 'EXPENSE'),
  category: Joi.string().trim().min(1).max(100),
  notes: Joi.string().trim().max(1000).allow('', null),
  date: Joi.date().iso(),
}).min(1).messages({ 'object.min': 'At least one field must be provided' });

const approvalSchema = Joi.object({
  rejectionNote: Joi.when('$action', {
    is: 'reject',
    then: Joi.string().trim().min(5).max(500).required().messages({
      'string.min': 'Rejection note must be at least 5 characters',
      'any.required': 'Rejection note is required when rejecting a record',
    }),
    otherwise: Joi.string().trim().max(500).allow('', null).optional(),
  }),
});

const recordFilterSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  type: Joi.string().valid('INCOME', 'EXPENSE').optional(),
  status: Joi.string().valid('PENDING', 'APPROVED', 'REJECTED').optional(),
  category: Joi.string().trim().optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).optional().messages({
    'date.min': 'End date must be after start date',
  }),
  sortBy: Joi.string().valid('date', 'amount', 'createdAt').default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

module.exports = {
  createRecordSchema,
  updateRecordSchema,
  approvalSchema,
  recordFilterSchema,
};
