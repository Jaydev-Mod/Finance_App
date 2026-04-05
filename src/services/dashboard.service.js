const { Transaction } = require('../models/Transaction');

// Helper — build base match filter based on role
const getBaseMatch = (userId, userRole, extraFilters = {}) => {
  const match = { isDeleted: false, ...extraFilters };
  if (userRole !== 'admin') {
    match.createdBy = userId;
  }
  return match;
};

// ─── 1. OVERVIEW SUMMARY ─────────────────────────────────────────────────────
// Total income, total expenses, net balance, transaction count
const getOverviewSummary = async (userId, userRole) => {
  const match = getBaseMatch(userId, userRole);

  const result = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: {
            $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
          },
        },
        totalExpenses: {
          $sum: {
            $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
          },
        },
        totalTransactions: { $sum: 1 },
        avgTransactionAmount: { $avg: '$amount' },
      },
    },
    {
      $addFields: {
        netBalance: { $subtract: ['$totalIncome', '$totalExpenses'] },
      },
    },
  ]);

  // If no transactions yet return zeroes
  return (
    result[0] || {
      totalIncome: 0,
      totalExpenses: 0,
      netBalance: 0,
      totalTransactions: 0,
      avgTransactionAmount: 0,
    }
  );
};

// ─── 2. CATEGORY WISE TOTALS ─────────────────────────────────────────────────
// Total amount per category, split by income and expense
const getCategoryBreakdown = async (userId, userRole) => {
  const match = getBaseMatch(userId, userRole);

  const result = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: '$_id.category',
        breakdown: {
          $push: {
            type: '$_id.type',
            total: '$total',
            count: '$count',
          },
        },
        categoryTotal: { $sum: '$total' },
      },
    },
    { $sort: { categoryTotal: -1 } },
    {
      $project: {
        _id: 0,
        category: '$_id',
        breakdown: 1,
        categoryTotal: 1,
      },
    },
  ]);

  return result;
};

// ─── 3. MONTHLY TRENDS ───────────────────────────────────────────────────────
// Income vs expenses grouped by month for a given year
const getMonthlyTrends = async (userId, userRole, year) => {
  const targetYear = Number(year) || new Date().getFullYear();

  const match = getBaseMatch(userId, userRole, {
    date: {
      $gte: new Date(`${targetYear}-01-01`),
      $lte: new Date(`${targetYear}-12-31`),
    },
  });

  const result = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: '$_id.month',
        data: {
          $push: {
            type: '$_id.type',
            total: '$total',
            count: '$count',
          },
        },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Normalize to all 12 months even if some have no data
  const months = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December',
  ];

  return months.map((monthName, index) => {
    const monthNum = index + 1;
    const found = result.find((r) => r._id === monthNum);

    const income = found?.data.find((d) => d.type === 'income')?.total || 0;
    const expense = found?.data.find((d) => d.type === 'expense')?.total || 0;
    const incomeCount = found?.data.find((d) => d.type === 'income')?.count || 0;
    const expenseCount = found?.data.find((d) => d.type === 'expense')?.count || 0;

    return {
      month: monthNum,
      monthName,
      income,
      expense,
      net: income - expense,
      transactionCount: incomeCount + expenseCount,
    };
  });
};

// ─── 4. WEEKLY TRENDS ────────────────────────────────────────────────────────
// Income vs expenses for each day of the current week
const getWeeklyTrends = async (userId, userRole) => {
  // Get start (Monday) and end (Sunday) of current week
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMonday = (dayOfWeek === 0 ? -6 : 1) - dayOfWeek;

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() + diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  const match = getBaseMatch(userId, userRole, {
    date: { $gte: startOfWeek, $lte: endOfWeek },
  });

  const result = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          day: { $dayOfWeek: '$date' }, // 1=Sunday, 2=Monday ... 7=Saturday
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
  ]);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // MongoDB $dayOfWeek: 1=Sun, 2=Mon ... 7=Sat — remap to Mon-Sun
  const remap = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 1: 6 };

  return days.map((dayName, index) => {
    const mongoDay = Object.keys(remap).find(
      (key) => remap[key] === index
    );

    const dayData = result.filter(
      (r) => r._id.day === Number(mongoDay)
    );

    const income = dayData.find((d) => d._id.type === 'income')?.total || 0;
    const expense = dayData.find((d) => d._id.type === 'expense')?.total || 0;

    return {
      day: dayName,
      income,
      expense,
      net: income - expense,
    };
  });
};

// ─── 5. RECENT TRANSACTIONS ──────────────────────────────────────────────────
// Last N transactions
const getRecentTransactions = async (userId, userRole, limit = 10) => {
  const match = getBaseMatch(userId, userRole);

  const transactions = await Transaction.find(match)
    .populate('createdBy', 'name email')
    .sort({ date: -1 })
    .limit(Number(limit));

  return transactions;
};

// ─── 6. TOP CATEGORIES ───────────────────────────────────────────────────────
// Top spending and top earning categories
const getTopCategories = async (userId, userRole, limitCount = 5) => {
  const match = getBaseMatch(userId, userRole);

  const result = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
    {
      $group: {
        _id: '$_id.type',
        categories: {
          $push: {
            category: '$_id.category',
            total: '$total',
            count: '$count',
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        type: '$_id',
        categories: { $slice: ['$categories', Number(limitCount)] },
      },
    },
  ]);

  return {
    topIncome: result.find((r) => r.type === 'income')?.categories || [],
    topExpense: result.find((r) => r.type === 'expense')?.categories || [],
  };
};

// ─── 7. FULL DASHBOARD ───────────────────────────────────────────────────────
// Single endpoint that returns everything at once
const getFullDashboard = async (userId, userRole, year) => {
  const [overview, categoryBreakdown, monthlyTrends, weeklyTrends, recentTransactions, topCategories] =
    await Promise.all([
      getOverviewSummary(userId, userRole),
      getCategoryBreakdown(userId, userRole),
      getMonthlyTrends(userId, userRole, year),
      getWeeklyTrends(userId, userRole),
      getRecentTransactions(userId, userRole, 10),
      getTopCategories(userId, userRole, 5),
    ]);

  return {
    overview,
    categoryBreakdown,
    monthlyTrends,
    weeklyTrends,
    recentTransactions,
    topCategories,
  };
};

module.exports = {
  getOverviewSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentTransactions,
  getTopCategories,
  getFullDashboard,
};