import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import { MONTH_NAMES } from '../utils/constants.js';

const getMonthBounds = (month, year) => {
  const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  return { start, end };
};

// @desc    Create or update monthly budget
// @route   POST /api/budget
// @access  Private
export const setBudget = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.body.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.body.year, 10) || now.getFullYear();
    const amount = Number(req.body.amount);
    const notes = (req.body.notes || '').trim();

    if (month < 1 || month > 12) {
      res.status(400);
      throw new Error('Month must be between 1 and 12.');
    }

    if (year < 2000 || year > 2100) {
      res.status(400);
      throw new Error('Year must be between 2000 and 2100.');
    }

    if (!Number.isFinite(amount) || amount < 1) {
      res.status(400);
      throw new Error('Budget amount must be at least 1.');
    }

    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, month, year },
      { amount: Math.round(amount * 100) / 100, notes },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    const { start, end } = getMonthBounds(month, year);
    const spentAgg = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: '$amount' },
        },
      },
    ]);

    const spent = spentAgg[0]?.totalSpent || 0;
    const remaining = Math.round((budget.amount - spent) * 100) / 100;
    const percentage = Math.round((spent / budget.amount) * 1000) / 10;

    res.status(200).json({
      success: true,
      message: `Budget for ${MONTH_NAMES[month - 1]} ${year} saved successfully.`,
      data: {
        budget: {
          _id: budget._id,
          month,
          year,
          amount: budget.amount,
          notes: budget.notes,
          spent: Math.round(spent * 100) / 100,
          remaining,
          percentage,
          isExceeded: spent > budget.amount,
          isNearLimit: spent <= budget.amount && percentage >= 80,
          updatedAt: budget.updatedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly budget with live spending stats
// @route   GET /api/budget
// @access  Private
export const getBudget = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();

    if (month < 1 || month > 12 || year < 2000 || year > 2100) {
      res.status(400);
      throw new Error('Invalid month or year provided.');
    }

    const { start, end } = getMonthBounds(month, year);

    const [budget, spentAgg, categoryAgg] = await Promise.all([
      Budget.findOne({ user: req.user._id, month, year }),
      Transaction.aggregate([
        {
          $match: {
            user: req.user._id,
            type: 'expense',
            date: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: null,
            totalSpent: { $sum: '$amount' },
          },
        },
      ]),
      Transaction.aggregate([
        {
          $match: {
            user: req.user._id,
            type: 'expense',
            date: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: '$category',
            amount: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { amount: -1 } },
      ]),
    ]);

    const spent = Math.round((spentAgg[0]?.totalSpent || 0) * 100) / 100;
    const categoryBreakdown = categoryAgg.map((item) => ({
      category: item._id,
      amount: Math.round(item.amount * 100) / 100,
      count: item.count,
    }));

    if (!budget) {
      return res.status(200).json({
        success: true,
        data: {
          budget: null,
          month,
          year,
          spent,
          categoryBreakdown,
        },
      });
    }

    const remaining = Math.round((budget.amount - spent) * 100) / 100;
    const percentage = Math.round((spent / budget.amount) * 1000) / 10;

    res.status(200).json({
      success: true,
      data: {
        budget: {
          _id: budget._id,
          month,
          year,
          amount: budget.amount,
          notes: budget.notes,
          spent,
          remaining,
          percentage,
          isExceeded: spent > budget.amount,
          isNearLimit: spent <= budget.amount && percentage >= 80,
          updatedAt: budget.updatedAt,
        },
        month,
        year,
        spent,
        categoryBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get budget history across months with actual spending
// @route   GET /api/budget/history
// @access  Private
export const getBudgetHistory = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ user: req.user._id })
      .sort({ year: -1, month: -1 })
      .limit(12);

    const history = await Promise.all(
      budgets.map(async (b) => {
        const { start, end } = getMonthBounds(b.month, b.year);
        const spentAgg = await Transaction.aggregate([
          {
            $match: {
              user: req.user._id,
              type: 'expense',
              date: { $gte: start, $lte: end },
            },
          },
          {
            $group: {
              _id: null,
              totalSpent: { $sum: '$amount' },
            },
          },
        ]);

        const spent = Math.round((spentAgg[0]?.totalSpent || 0) * 100) / 100;
        const remaining = Math.round((b.amount - spent) * 100) / 100;
        const percentage = Math.round((spent / b.amount) * 1000) / 10;

        return {
          _id: b._id,
          month: b.month,
          year: b.year,
          label: `${MONTH_NAMES[b.month - 1]} ${b.year}`,
          amount: b.amount,
          notes: b.notes,
          spent,
          remaining,
          percentage,
          isExceeded: spent > b.amount,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: { history },
    });
  } catch (error) {
    next(error);
  }
};
