const Joi = require('joi');

const createTransactionSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required(),
  type: Joi.string().valid('income', 'expense').required(),
  category: Joi.string()
    .valid(
      'salary',
      'freelance',
      'investment',
      'food',
      'transport',
      'utilities',
      'entertainment',
      'healthcare',
      'education',
      'shopping',
      'rent',
      'other'
    )
    .required(),
  date: Joi.date().iso().default(() => new Date()),
  notes: Joi.string().max(300).allow('', null),
});

const updateTransactionSchema = Joi.object({
  amount: Joi.number().positive().precision(2),
  type: Joi.string().valid('income', 'expense'),
  category: Joi.string().valid(
    'salary',
    'freelance',
    'investment',
    'food',
    'transport',
    'utilities',
    'entertainment',
    'healthcare',
    'education',
    'shopping',
    'rent',
    'other'
  ),
  date: Joi.date().iso(),
  notes: Joi.string().max(300).allow('', null),
});

const transactionQuerySchema = Joi.object({
  type: Joi.string().valid('income', 'expense'),
  category: Joi.string().valid(
    'salary',
    'freelance',
    'investment',
    'food',
    'transport',
    'utilities',
    'entertainment',
    'healthcare',
    'education',
    'shopping',
    'rent',
    'other'
  ),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')),
  minAmount: Joi.number().positive(),
  maxAmount: Joi.number().positive().min(Joi.ref('minAmount')),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().valid('date', 'amount', 'createdAt').default('date'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

module.exports = {
  createTransactionSchema,
  updateTransactionSchema,
  transactionQuerySchema,
}; 