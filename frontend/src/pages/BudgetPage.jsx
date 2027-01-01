import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  PiggyBank,
  AlertTriangle,
  CheckCircle2,
  Wallet,
  TrendingDown,
  Save,
} from 'lucide-react';
import {
  getBudget,
  setBudget,
  getBudgetHistory,
} from '../services/budgetService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { CATEGORY_COLORS, MONTH_OPTIONS } from '../utils/constants';
import { formatCurrency, getErrorMessage } from '../utils/formatters';

export default function BudgetPage() {
  const { currency } = useAuth();
  const toast = useToast();
  const { refreshKey, triggerRefresh } = useOutletContext();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [budgetData, setBudgetData] = useState(null);
  const [history, setHistory] = useState([]);
  const [amountInput, setAmountInput] = useState('');
  const [notesInput, setNotesInput] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadBudget = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [currentRes, historyRes] = await Promise.all([
        getBudget({ month: selectedMonth, year: selectedYear }),
        getBudgetHistory(),
      ]);
      setBudgetData(currentRes.data);
      setHistory(historyRes.data.history || []);
      if (currentRes.data.budget) {
        setAmountInput(String(currentRes.data.budget.amount));
        setNotesInput(currentRes.data.budget.notes || '');
      } else {
        setAmountInput('');
        setNotesInput('');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load budget details.'));
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    loadBudget();
  }, [loadBudget, refreshKey]);

  const handleSave = async (e) => {
    e.preventDefault();
    const numeric = Number(amountInput);
    if (!Number.isFinite(numeric) || numeric < 1) {
      toast.error('Please enter a valid budget amount of at least 1.');
      return;
    }

    setSaving(true);
    try {
      await setBudget({
        month: selectedMonth,
        year: selectedYear,
        amount: numeric,
        notes: notesInput.trim(),
      });
      toast.success('Monthly budget saved!');
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save budget.'));
    } finally {
      setSaving(false);
    }
  };

  const monthLabel =
    MONTH_OPTIONS.find((m) => m.value === selectedMonth)?.label || '';
  const yearOptions = Array.from({ length: 5 }, (_, idx) => now.getFullYear() - 2 + idx);

  const budget = budgetData?.budget;
  const spent = budgetData?.spent || 0;
  const remaining = budget ? budget.remaining : 0;
  const percentage = budget ? budget.percentage : 0;
  const isExceeded = Boolean(budget?.isExceeded);
  const isNearLimit = Boolean(budget?.isNearLimit);
  const breakdown = budgetData?.categoryBreakdown || [];

  if (loading && !budgetData) {
    return <LoadingSpinner label="Loading monthly budget..." />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Period Selector */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Budget for {monthLabel} {selectedYear}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track monthly spending limits and receive instant over-budget alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Select budget month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="input-field w-36 py-2"
          >
            {MONTH_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Select budget year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="input-field w-24 py-2"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadBudget} />

      {/* Warning / Status Banner */}
      {budget && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            isExceeded
              ? 'border-rose-200 bg-rose-50/90 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
              : isNearLimit
              ? 'border-amber-200 bg-amber-50/90 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
              : 'border-emerald-200 bg-emerald-50/90 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
          }`}
        >
          {isExceeded || isNearLimit ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <div>
            <p className="text-sm font-bold">
              {isExceeded
                ? `Warning: You have exceeded your ${monthLabel} budget by ${formatCurrency(
                    Math.abs(remaining),
                    currency
                  )}!`
                : isNearLimit
                ? `Heads up: You have used ${percentage}% of your ${monthLabel} budget.`
                : `Great job! You are comfortably within your ${monthLabel} budget.`}
            </p>
            <p className="mt-0.5 text-xs opacity-90">
              Total expenses so far: {formatCurrency(spent, currency)} out of{' '}
              {formatCurrency(budget.amount, currency)}.
            </p>
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Monthly Budget"
          value={budget ? formatCurrency(budget.amount, currency) : 'Not set'}
          icon={PiggyBank}
          tone="brand"
          subtitle={`${monthLabel} ${selectedYear} limit`}
        />
        <StatCard
          title="Total Spent"
          value={formatCurrency(spent, currency)}
          icon={TrendingDown}
          tone={isExceeded ? 'rose' : 'amber'}
          subtitle={
            budget ? `${percentage}% of budget used` : 'Set a budget to track %'
          }
        />
        <StatCard
          title={isExceeded ? 'Over Budget By' : 'Remaining Budget'}
          value={
            budget
              ? formatCurrency(Math.abs(remaining), currency)
              : '—'
          }
          icon={Wallet}
          tone={isExceeded ? 'rose' : 'emerald'}
          subtitle={
            budget
              ? isExceeded
                ? 'Spending exceeded target'
                : 'Available for the rest of month'
              : 'No target configured'
          }
        />
      </div>

      {/* Main Grid: Set Form + Progress / Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Form */}
        <div className="card p-6 lg:col-span-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {budget ? 'Update Monthly Budget' : 'Set Monthly Budget'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Configure your spending target for {monthLabel} {selectedYear}.
          </p>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <Input
              id="budget-amount"
              type="number"
              min="1"
              step="0.01"
              label={`Budget Amount (${currency})`}
              placeholder="e.g. 2500"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              required
            />
            <div>
              <label htmlFor="budget-notes" className="label-text">
                Goal Note (Optional)
              </label>
              <textarea
                id="budget-notes"
                rows={3}
                maxLength={200}
                placeholder="e.g. Saving up for upcoming vacation, limit dining out..."
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                className="input-field resize-none"
              />
            </div>

            <Button type="submit" loading={saving} icon={Save} className="w-full">
              {budget ? 'Update Budget' : 'Save Budget'}
            </Button>
          </form>
        </div>

        {/* Visual Progress & Category Share */}
        <div className="card p-6 lg:col-span-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Spending Against Budget
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Real-time progress based on your recorded {monthLabel} expenses.
          </p>

          {!budget ? (
            <EmptyState
              icon={PiggyBank}
              title="No budget set for this month"
              description="Enter a monthly target on the left to start tracking your budget usage."
              compact
            />
          ) : (
            <div className="mt-5 space-y-5">
              <div>
                <div className="mb-2 flex items-end justify-between">
                  <span className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {percentage}%
                  </span>
                  <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                    {formatCurrency(spent, currency)} /{' '}
                    {formatCurrency(budget.amount, currency)}
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isExceeded
                        ? 'bg-rose-500'
                        : isNearLimit
                        ? 'bg-amber-500'
                        : 'bg-brand-500'
                    }`}
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>
                {budget.notes && (
                  <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs italic text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                    &ldquo;{budget.notes}&rdquo;
                  </p>
                )}
              </div>

              {breakdown.length > 0 && (
                <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Top Drivers of Spending
                  </h4>
                  <div className="space-y-2.5">
                    {breakdown.slice(0, 5).map((item) => {
                      const pctOfBudget = Math.round(
                        (item.amount / budget.amount) * 1000
                      ) / 10;
                      return (
                        <div key={item.category} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-700 dark:text-slate-200">
                              {item.category}
                            </span>
                            <span className="tabular-nums text-slate-600 dark:text-slate-300">
                              <strong>{formatCurrency(item.amount, currency)}</strong>{' '}
                              <span className="text-slate-400">({pctOfBudget}% of budget)</span>
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, pctOfBudget)}%`,
                                backgroundColor:
                                  CATEGORY_COLORS[item.category] || '#64748b',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Budget History */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Budget History
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Review how your past monthly budgets performed against actual expenses
          </p>
        </div>

        {!history.length ? (
          <EmptyState
            icon={PiggyBank}
            title="No budget history yet"
            description="Your saved monthly budgets will appear here for easy comparison."
            compact
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-5 py-3">Period</th>
                  <th className="px-4 py-3 text-right">Budget</th>
                  <th className="px-4 py-3 text-right">Spent</th>
                  <th className="px-4 py-3 text-right">Remaining</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {history.map((item) => (
                  <tr
                    key={item._id}
                    onClick={() => {
                      setSelectedMonth(item.month);
                      setSelectedYear(item.year);
                    }}
                    className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                      {item.label}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                      {formatCurrency(item.amount, currency)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(item.spent, currency)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold tabular-nums ${
                        item.isExceeded
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {item.isExceeded ? '-' : ''}
                      {formatCurrency(Math.abs(item.remaining), currency)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isExceeded
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        }`}
                      >
                        {item.isExceeded ? 'Exceeded' : 'On Track'} ({item.percentage}%)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
