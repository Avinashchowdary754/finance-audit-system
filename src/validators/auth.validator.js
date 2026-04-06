const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 100 characters',
    'any.required': 'Name is required',
  }),
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(8).max(128).required().messages({
    'string.min': 'Password must be at least 8 characters',
    'any.required': 'Password is required',
  }),
  role: Joi.string().valid('ADMIN', 'ANALYST', 'VIEWER').default('VIEWER'),
});

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
});

const createUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().lowercase().trim().required(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string().valid('ADMIN', 'ANALYST', 'VIEWER').required(),
  status: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE'),
});

const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  status: Joi.string().valid('ACTIVE', 'INACTIVE'),
  role: Joi.string().valid('ADMIN', 'ANALYST', 'VIEWER'),
}).min(1).messages({ 'object.min': 'At least one field must be provided' });

module.exports = {
  registerSchema,
  loginSchema,
  createUserSchema,
  updateUserSchema,
};
