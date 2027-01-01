import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../../utils/constants';
import { toDateInputValue } from '../../utils/formatters';

const INITIAL_FORM = {
  title: '',
  amount: '',
  type: 'expense',
  category: 'Food',
  date: toDateInputValue(new Date()),
  paymentMethod: 'Debit Card',
  description: '',
};

export function TransactionFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  loading = false,
}) {
  const isEditing = Boolean(initialData?._id);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (initialData) {
      setForm({
        title: initialData.title || '',
        amount: String(initialData.amount ?? ''),
        type: initialData.type || 'expense',
        category: initialData.category || 'Food',
        date: toDateInputValue(initialData.date || new Date()),
        paymentMethod: initialData.paymentMethod || 'Debit Card',
        description: initialData.description || '',
      });
    } else {
      setForm({ ...INITIAL_FORM, date: toDateInputValue(new Date()) });
    }
  }, [isOpen, initialData]);

  const categories =
    form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    const nextCategories =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategories.includes(prev.category)
        ? prev.category
        : nextType === 'income'
        ? 'Salary'
        : 'Food',
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Title is required.';
    const num = Number(form.amount);
    if (!form.amount || !Number.isFinite(num) || num <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than 0.';
    }
    if (!form.category) nextErrors.category = 'Select a category.';
    if (!form.date) nextErrors.date = 'Select a date.';
    if (!form.paymentMethod) nextErrors.paymentMethod = 'Select a payment method.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await onSubmit({
        title: form.title.trim(),
        amount: Number(form.amount),
        type: form.type,
        category: form.category,
        date: form.date,
        paymentMethod: form.paymentMethod,
        description: form.description.trim(),
      });
    } catch {
      // Error toast is handled by caller
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Transaction' : 'Add New Transaction'}
      subtitle={
        isEditing
          ? 'Update the details of this record.'
          : 'Log a new expense or income entry to your account.'
      }
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Transaction Type Toggle */}
        <div>
          <span className="label-text">Transaction Type</span>
          <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-all ${
                form.type === 'expense'
                  ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-900 dark:text-rose-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-all ${
                form.type === 'income'
                  ? 'bg-white text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              <ArrowDownLeft className="h-4 w-4" />
              Income
            </button>
          </div>
        </div>

        <Input
          id="tx-title"
          name="title"
          label="Title"
          placeholder={
            form.type === 'income'
              ? 'e.g. Monthly Salary, Freelance Project'
              : 'e.g. Grocery Shopping, Flight Ticket'
          }
          value={form.title}
          onChange={handleChange}
          error={errors.title}
          maxLength={100}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="tx-amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            label="Amount"
            placeholder="0.00"
            value={form.amount}
            onChange={handleChange}
            error={errors.amount}
          />
          <Input
            id="tx-date"
            name="date"
            type="date"
            label="Date"
            value={form.date}
            onChange={handleChange}
            error={errors.date}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="tx-category"
            name="category"
            label="Category"
            value={form.category}
            onChange={handleChange}
            options={categories}
            error={errors.category}
          />
          <Select
            id="tx-payment"
            name="paymentMethod"
            label="Payment Method"
            value={form.paymentMethod}
            onChange={handleChange}
            options={PAYMENT_METHODS}
            error={errors.paymentMethod}
          />
        </div>

        <div>
          <label htmlFor="tx-description" className="label-text">
            Description (Optional)
          </label>
          <textarea
            id="tx-description"
            name="description"
            rows={3}
            maxLength={500}
            placeholder="Add notes, receipt details, or merchant info..."
            value={form.description}
            onChange={handleChange}
            className="input-field resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEditing ? 'Save Changes' : 'Add Transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
