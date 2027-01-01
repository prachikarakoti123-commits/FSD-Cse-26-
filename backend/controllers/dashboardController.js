import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import { MONTH_NAMES } from '../utils/constants.js';

const roundMoney = (val) => Math.round((val || 0) * 100) / 100;

// @desc    Get dashboard & analytics statistics for the logged-in user
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const trendMonths = Math.min(12, Math.max(3, parseInt(req.query.months, 10) || 6));

    const monthStart = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const monthEnd = new Date(year, month, 0, 23, 59, 59, 999);

    // Trend start: N months back inclusive of selected month
    const trendStart = new Date(year, month - trendMonths, 1, 0, 0, 0, 0);

    // Weekly spending window: last 7 days ending today (or end of selected month if historical)
    const isCurrentMonth =
      month === now.getMonth() + 1 && year === now.getFullYear();
    const weekEnd = isCurrentMonth ? new Date(now) : new Date(monthEnd);
    weekEnd.setHours(23, 59, 59, 999);
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const userId = req.user._id;

    const [
      allTimeAgg,
      selectedMonthAgg,
      categoryAgg,
      recentTransactions,
      trendAgg,
      weeklyAgg,
      monthlyCountAgg,
      currentBudget,
      totalTransactionsCount,
    ] = await Promise.all([
      // All-time income & expense totals
      Transaction.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
          },
        },
      ]),
      // Selected month income & expense totals
      Transaction.aggregate([
        {
          $match: {
            user: userId,
            date: { $gte: monthStart, $lte: monthEnd },
          },
        },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      // Category-wise expenses for selected month
      Transaction.aggregate([
        {
          $match: {
            user: userId,
            type: 'expense',
            date: { $gte: monthStart, $lte: monthEnd },
          },
        },
        {
          $group: {
            _id: '$category',
            value: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { value: -1 } },
      ]),
      // 6 most recent transactions overall
      Transaction.find({ user: userId })
        .sort({ date: -1, createdAt: -1 })
        .limit(6),
      // Monthly trend for income & expense
      Transaction.aggregate([
        {
          $match: {
            user: userId,
            date: { $gte: trendStart, $lte: monthEnd },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
              type: '$type',
            },
            total: { $sum: '$amount' },
          },
        },
      ]),
      // Daily expense & income totals for the 7-day window
      Transaction.aggregate([
        {
          $match: {
            user: userId,
            date: { $gte: weekStart, $lte: weekEnd },
          },
        },
        {
          $group: {
            _id: {
              dateStr: {
                $dateToString: { format: '%Y-%m-%d', date: '$date' },
              },
              type: '$type',
            },
            total: { $sum: '$amount' },
          },
        },
      ]),
      // Payment method breakdown for selected month expenses
      Transaction.aggregate([
        {
          $match: {
            user: userId,
            type: 'expense',
            date: { $gte: monthStart, $lte: monthEnd },
          },
        },
        {
          $group: {
            _id: '$paymentMethod',
            value: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { value: -1 } },
      ]),
      // Budget for selected month
      Budget.findOne({ user: userId, month, year }),
      // Total transactions count
      Transaction.countDocuments({ user: userId }),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    allTimeAgg.forEach((item) => {
      if (item._id === 'income') totalIncome = item.total;
      if (item._id === 'expense') totalExpenses = item.total;
    });

    let monthlyIncome = 0;
    let monthlyExpenses = 0;
    let monthlyTxCount = 0;
    selectedMonthAgg.forEach((item) => {
      if (item._id === 'income') monthlyIncome = item.total;
      if (item._id === 'expense') monthlyExpenses = item.total;
      monthlyTxCount += item.count;
    });

    const totalBalance = roundMoney(totalIncome - totalExpenses);
    const monthlySavings = roundMoney(monthlyIncome - monthlyExpenses);
    const savingsRate =
      monthlyIncome > 0
        ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 1000) / 10
        : 0;

    // Build filled monthly overview array
    const trendMap = new Map();
    trendAgg.forEach((item) => {
      const key = `${item._id.year}-${item._id.month}`;
      if (!trendMap.has(key)) {
        trendMap.set(key, { income: 0, expense: 0 });
      }
      const entry = trendMap.get(key);
      if (item._id.type === 'income') entry.income = item.total;
      if (item._id.type === 'expense') entry.expense = item.total;
    });

    const monthlyTrend = [];
    for (let i = trendMonths - 1; i >= 0; i -= 1) {
      const d = new Date(year, month - 1 - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const key = `${y}-${m}`;
      const vals = trendMap.get(key) || { income: 0, expense: 0 };
      const inc = roundMoney(vals.income);
      const exp = roundMoney(vals.expense);
      monthlyTrend.push({
        label: `${MONTH_NAMES[m - 1]} ${String(y).slice(-2)}`,
        month: m,
        year: y,
        income: inc,
        expense: exp,
        savings: roundMoney(inc - exp),
      });
    }

    // Build filled 7-day weekly spending overview array
    const weeklyMap = new Map();
    weeklyAgg.forEach((item) => {
      const key = item._id.dateStr;
      if (!weeklyMap.has(key)) {
        weeklyMap.set(key, { income: 0, expense: 0 });
      }
      const entry = weeklyMap.get(key);
      if (item._id.type === 'income') entry.income = item.total;
      if (item._id.type === 'expense') entry.expense = item.total;
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyOverview = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const key = `${yyyy}-${mm}-${dd}`;
      const vals = weeklyMap.get(key) || { income: 0, expense: 0 };
      weeklyOverview.push({
        date: key,
        day: `${dayNames[d.getDay()]} ${d.getDate()}`,
        income: roundMoney(vals.income),
        expense: roundMoney(vals.expense),
      });
    }

    const totalCategorySpent = categoryAgg.reduce((sum, c) => sum + c.value, 0);
    const categoryBreakdown = categoryAgg.map((item) => ({
      name: item._id,
      value: roundMoney(item.value),
      count: item.count,
      percentage:
        totalCategorySpent > 0
          ? Math.round((item.value / totalCategorySpent) * 1000) / 10
          : 0,
    }));

    const paymentBreakdown = monthlyCountAgg.map((item) => ({
      name: item._id,
      value: roundMoney(item.value),
      count: item.count,
    }));

    const budgetStatus = currentBudget
      ? {
          amount: currentBudget.amount,
          spent: roundMoney(monthlyExpenses),
          remaining: roundMoney(currentBudget.amount - monthlyExpenses),
          percentage:
            Math.round((monthlyExpenses / currentBudget.amount) * 1000) / 10,
          isExceeded: monthlyExpenses > currentBudget.amount,
          isNearLimit:
            monthlyExpenses <= currentBudget.amount &&
            monthlyExpenses / currentBudget.amount >= 0.8,
        }
      : null;

    res.status(200).json({
      success: true,
      data: {
        period: {
          month,
          year,
          label: `${MONTH_NAMES[month - 1]} ${year}`,
        },
        totals: {
          totalBalance,
          totalIncome: roundMoney(totalIncome),
          totalExpenses: roundMoney(totalExpenses),
          monthlyIncome: roundMoney(monthlyIncome),
          monthlyExpenses: roundMoney(monthlyExpenses),
          monthlySavings,
          savingsRate,
          monthlyTxCount,
          totalTransactionsCount,
        },
        topCategory: categoryBreakdown[0] || null,
        budgetStatus,
        monthlyTrend,
        weeklyOverview,
        categoryBreakdown,
        paymentBreakdown,
        recentTransactions,
      },
    });
  } catch (error) {
    next(error);
  }
};
