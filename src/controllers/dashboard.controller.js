const dashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/response.utils');

const getFullDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getFullDashboard(
      req.user._id,
      req.user.role,
      req.query.year
    );
    sendSuccess(res, 200, 'Dashboard data fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

const getOverviewSummary = async (req, res, next) => {
  try {
    const data = await dashboardService.getOverviewSummary(
      req.user._id,
      req.user.role
    );
    sendSuccess(res, 200, 'Overview summary fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

const getCategoryBreakdown = async (req, res, next) => {
  try {
    const data = await dashboardService.getCategoryBreakdown(
      req.user._id,
      req.user.role
    );
    sendSuccess(res, 200, 'Category breakdown fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

const getMonthlyTrends = async (req, res, next) => {
  try {
    const data = await dashboardService.getMonthlyTrends(
      req.user._id,
      req.user.role,
      req.query.year
    );
    sendSuccess(res, 200, 'Monthly trends fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

const getWeeklyTrends = async (req, res, next) => {
  try {
    const data = await dashboardService.getWeeklyTrends(
      req.user._id,
      req.user.role
    );
    sendSuccess(res, 200, 'Weekly trends fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

const getRecentTransactions = async (req, res, next) => {
  try {
    const limit = req.query.limit || 10;
    const data = await dashboardService.getRecentTransactions(
      req.user._id,
      req.user.role,
      limit
    );
    sendSuccess(res, 200, 'Recent transactions fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

const getTopCategories = async (req, res, next) => {
  try {
    const limit = req.query.limit || 5;
    const data = await dashboardService.getTopCategories(
      req.user._id,
      req.user.role,
      limit
    );
    sendSuccess(res, 200, 'Top categories fetched successfully', data);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFullDashboard,
  getOverviewSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentTransactions,
  getTopCategories,
};