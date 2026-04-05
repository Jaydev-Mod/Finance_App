const Joi = require('joi');

const updateRoleSchema = Joi.object({
  role: Joi.string().valid('viewer', 'analyst', 'admin').required(),
});

const updateStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(50),
  email: Joi.string().email(),
});

module.exports = { updateRoleSchema, updateStatusSchema, updateUserSchema };