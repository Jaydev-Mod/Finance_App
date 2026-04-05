const express = require('express');
const router = express.Router();

const transactionController = require('../controllers/transaction.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  createTransactionSchema,
  updateTransactionSchema,
  transactionQuerySchema,
} = require('../validations/transaction.validation');

// All transaction routes require login
router.use(protect);

// Viewer can only read
// Analyst can only read
// Admin can do everything

router.get(
  '/',
  validate(transactionQuerySchema, 'query'),
  transactionController.getAllTransactions
);

router.get('/:id', transactionController.getTransactionById);

// Only admin and analyst can create
router.post(
  '/',
  requireRole('admin', 'analyst'),
  validate(createTransactionSchema),
  transactionController.createTransaction
);

// Only admin and analyst can update
router.patch(
  '/:id',
  requireRole('admin', 'analyst'),
  validate(updateTransactionSchema),
  transactionController.updateTransaction
);

// Only admin can delete
router.delete(
  '/:id',
  requireRole('admin'),
  transactionController.deleteTransaction
);

module.exports = router;