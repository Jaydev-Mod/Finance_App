const transactionService = require('../services/transaction.service');
const { sendSuccess } = require('../utils/response.utils');

const createTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionService.createTransaction(
      req.body,
      req.user._id
    );
    sendSuccess(res, 201, 'Transaction created successfully', transaction);
  } catch (error) {
    next(error);
  }
};

const getAllTransactions = async (req, res, next) => {
  try {
    const { transactions, meta } = await transactionService.getAllTransactions(
      req.query,
      req.user._id,
      req.user.role
    );
    sendSuccess(res, 200, 'Transactions fetched successfully', transactions, meta);
  } catch (error) {
    next(error);
  }
};

const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await transactionService.getTransactionById(
      req.params.id,
      req.user._id,
      req.user.role
    );
    sendSuccess(res, 200, 'Transaction fetched successfully', transaction);
  } catch (error) {
    next(error);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionService.updateTransaction(
      req.params.id,
      req.body,
      req.user._id,
      req.user.role
    );
    sendSuccess(res, 200, 'Transaction updated successfully', transaction);
  } catch (error) {
    next(error);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    await transactionService.deleteTransaction(
      req.params.id,
      req.user._id,
      req.user.role
    );
    sendSuccess(res, 200, 'Transaction deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};