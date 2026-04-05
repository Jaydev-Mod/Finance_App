const { Transaction } = require('../models/Transaction');
const { NotFoundError, ForbiddenError } = require('../utils/errors.utils');

// Create a new transaction
const createTransaction = async (data, userId) => {
  const transaction = await Transaction.create({
    ...data,
    createdBy: userId,
  });

  return transaction;
};

// Get all transactions with filters + pagination
const getAllTransactions = async (query = {}, userId, userRole) => {
  const {
    type,
    category,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    page = 1,
    limit = 10,
    sortBy = 'date',
    sortOrder = 'desc',
  } = query;

  const filter = {};

  // Viewers and analysts can only see their own transactions
  // Admins can see all transactions
  if (userRole !== 'admin') {
    filter.createdBy = userId;
  }

  // Apply filters
  if (type) filter.type = type;
  if (category) filter.category = category;

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  if (minAmount || maxAmount) {
    filter.amount = {};
    if (minAmount) filter.amount.$gte = Number(minAmount);
    if (maxAmount) filter.amount.$lte = Number(maxAmount);
  }

  const skip = (page - 1) * limit;
  const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .populate('createdBy', 'name email role')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit)),
    Transaction.countDocuments(filter),
  ]);

  return {
    transactions,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get single transaction by ID
const getTransactionById = async (id, userId, userRole) => {
  const transaction = await Transaction.findById(id).populate(
    'createdBy',
    'name email role'
  );

  if (!transaction) throw new NotFoundError('Transaction not found');

  // Non-admins can only view their own transactions
  if (
    userRole !== 'admin' &&
    transaction.createdBy._id.toString() !== userId.toString()
  ) {
    throw new ForbiddenError('You do not have access to this transaction');
  }

  return transaction;
};

// Update transaction
const updateTransaction = async (id, updates, userId, userRole) => {
  const transaction = await Transaction.findById(id);

  if (!transaction) throw new NotFoundError('Transaction not found');

  // Only admin or the owner can update
  if (
    userRole !== 'admin' &&
    transaction.createdBy.toString() !== userId.toString()
  ) {
    throw new ForbiddenError('You are not allowed to update this transaction');
  }

  const updated = await Transaction.findByIdAndUpdate(
    id,
    updates,
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email role');

  return updated;
};

// Soft delete transaction
const deleteTransaction = async (id, userId, userRole) => {
  const transaction = await Transaction.findById(id);

  if (!transaction) throw new NotFoundError('Transaction not found');

  // Only admin or the owner can delete
  if (
    userRole !== 'admin' &&
    transaction.createdBy.toString() !== userId.toString()
  ) {
    throw new ForbiddenError('You are not allowed to delete this transaction');
  }

  await Transaction.findByIdAndUpdate(id, { isDeleted: true });
};

module.exports = {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};