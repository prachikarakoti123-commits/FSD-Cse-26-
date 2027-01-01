import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import {
  ALL_CATEGORIES,
  PAYMENT_METHODS,
  TRANSACTION_TYPES,
} from '../utils/constants.js';

// Escape regex metacharacters to safely build search queries
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Add a new transaction
// @route   POST /api/transactions
// @access  Private
export const createTransaction = async (req, res, next) => {
  try {
    const {
      title,
      amount,
      type,
      category,
      date,
      paymentMethod,
      description,
    } = req.body;

    if (!title || !amount || !type || !category || !paymentMethod) {
      res.status(400);
      throw new Error(
        'Please provide title, amount, type, category, and payment method.'
      );
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      res.status(400);
      throw new Error('Amount must be a positive number.');
    }

    const normalizedType = type.toLowerCase();
    if (!TRANSACTION_TYPES.includes(normalizedType)) {
      res.status(400);
      throw new Error('Transaction type must be income or expense.');
    }

    if (!ALL_CATEGORIES.includes(category)) {
      res.status(400);
      throw new Error('Invalid category selected.');
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      res.status(400);
      throw new Error('Invalid payment method selected.');
    }

    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      res.status(400);
      throw new Error('Please provide a valid date.');
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      title: title.trim(),
      amount: Math.round(numericAmount * 100) / 100,
      type: normalizedType,
      category,
      date: parsedDate,
      paymentMethod,
      description: (description || '').trim(),
    });

    res.status(201).json({
      success: true,
      message: `${normalizedType === 'income' ? 'Income' : 'Expense'} added successfully.`,
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all transactions for the logged-in user with search & filters
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res, next) => {
  try {
    const {
      search,
      category,
      type,
      paymentMethod,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      sort = 'date_desc',
      page = 1,
      limit = 50,
    } = req.query;

    const query = { user: req.user._id };

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { category: { $regex: safeSearch, $options: 'i' } },
        { paymentMethod: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (type && type !== 'all' && TRANSACTION_TYPES.includes(type.toLowerCase())) {
      query.type = type.toLowerCase();
    }

    if (paymentMethod && paymentMethod !== 'all') {
      query.paymentMethod = paymentMethod;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const start = new Date(startDate);
        if (!Number.isNaN(start.getTime())) {
          start.setHours(0, 0, 0, 0);
          query.date.$gte = start;
        }
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!Number.isNaN(end.getTime())) {
          end.setHours(23, 59, 59, 999);
          query.date.$lte = end;
        }
      }
      if (Object.keys(query.date).length === 0) {
        delete query.date;
      }
    }

    if (minAmount !== undefined && minAmount !== '') {
      const min = Number(minAmount);
      if (Number.isFinite(min) && min >= 0) {
        query.amount = { ...(query.amount || {}), $gte: min };
      }
    }

    if (maxAmount !== undefined && maxAmount !== '') {
      const max = Number(maxAmount);
      if (Number.isFinite(max) && max >= 0) {
        query.amount = { ...(query.amount || {}), $lte: max };
      }
    }

    const sortOptions = {
      date_desc: { date: -1, createdAt: -1 },
      date_asc: { date: 1, createdAt: 1 },
      amount_desc: { amount: -1, date: -1 },
      amount_asc: { amount: 1, date: -1 },
    };

    const sortBy = sortOptions[sort] || sortOptions.date_desc;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [transactions, total, summaryAgg] = await Promise.all([
      Transaction.find(query).sort(sortBy).skip(skip).limit(limitNum),
      Transaction.countDocuments(query),
      Transaction.aggregate([
        { $match: query },
        {
          $group: {
            _id: '$type',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    let filteredIncome = 0;
    let filteredExpense = 0;
    summaryAgg.forEach((item) => {
      if (item._id === 'income') filteredIncome = item.totalAmount;
      if (item._id === 'expense') filteredExpense = item.totalAmount;
    });

    res.status(200).json({
      success: true,
      data: {
        transactions,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum) || 1,
        },
        summary: {
          income: Math.round(filteredIncome * 100) / 100,
          expense: Math.round(filteredExpense * 100) / 100,
          net: Math.round((filteredIncome - filteredExpense) * 100) / 100,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single transaction by ID
// @route   GET /api/transactions/:id
// @access  Private
export const getTransactionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error('Invalid transaction ID.');
    }

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found.');
    }

    res.status(200).json({
      success: true,
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const updateTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error('Invalid transaction ID.');
    }

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found.');
    }

    const {
      title,
      amount,
      type,
      category,
      date,
      paymentMethod,
      description,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        throw new Error('Title cannot be empty.');
      }
      transaction.title = title.trim();
    }

    if (amount !== undefined) {
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        res.status(400);
        throw new Error('Amount must be a positive number.');
      }
      transaction.amount = Math.round(numericAmount * 100) / 100;
    }

    if (type !== undefined) {
      const normalizedType = type.toLowerCase();
      if (!TRANSACTION_TYPES.includes(normalizedType)) {
        res.status(400);
        throw new Error('Transaction type must be income or expense.');
      }
      transaction.type = normalizedType;
    }

    if (category !== undefined) {
      if (!ALL_CATEGORIES.includes(category)) {
        res.status(400);
        throw new Error('Invalid category selected.');
      }
      transaction.category = category;
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        res.status(400);
        throw new Error('Please provide a valid date.');
      }
      transaction.date = parsedDate;
    }

    if (paymentMethod !== undefined) {
      if (!PAYMENT_METHODS.includes(paymentMethod)) {
        res.status(400);
        throw new Error('Invalid payment method selected.');
      }
      transaction.paymentMethod = paymentMethod;
    }

    if (description !== undefined) {
      transaction.description = description.trim();
    }

    const updatedTransaction = await transaction.save();

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully.',
      data: { transaction: updatedTransaction },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error('Invalid transaction ID.');
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found.');
    }

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully.',
      data: { id },
    });
  } catch (error) {
    next(error);
  }
};
