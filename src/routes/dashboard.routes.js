const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboard.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

// All dashboard routes require login
router.use(protect);

// Viewer can only see overview and recent transactions
// Analyst and Admin can see everything

router.get(
  '/',
  requireRole('admin', 'analyst', 'viewer'),
  dashboardController.getFullDashboard
);

router.get(
  '/overview',
  requireRole('admin', 'analyst', 'viewer'),
  dashboardController.getOverviewSummary
);

router.get(
  '/recent',
  requireRole('admin', 'analyst', 'viewer'),
  dashboardController.getRecentTransactions
);

router.get(
  '/categories',
  requireRole('admin', 'analyst'),
  dashboardController.getCategoryBreakdown
);

router.get(
  '/top-categories',
  requireRole('admin', 'analyst'),
  dashboardController.getTopCategories
);

router.get(
  '/monthly',
  requireRole('admin', 'analyst'),
  dashboardController.getMonthlyTrends
);

router.get(
  '/weekly',
  requireRole('admin', 'analyst'),
  dashboardController.getWeeklyTrends
);

module.exports = router;