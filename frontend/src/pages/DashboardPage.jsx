import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowRight,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import { getDashboardStats } from '../services/dashboardService';
import {
  updateTransaction,
  deleteTransaction,
} from '../services/transactionService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { TransactionFormModal } from '../components/transactions/TransactionFormModal';
import { MonthlyOverviewChart } from '../components/charts/MonthlyOverviewChart';
import { IncomeExpenseChart } from '../components/charts/IncomeExpenseChart';
import { CategoryPieChart } from '../components/charts/CategoryPieChart';
import { formatCurrency, getErrorMessage } from '../utils/formatters';
import { MONTH_OPTIONS } from '../utils/constants';

export default function DashboardPage() {
  const { user, currency } = useAuth();
  const toast = useToast();
  const { refreshKey, triggerRefresh, openQuickAdd } = useOutletContext();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Inline edit/delete for recent transactions
  const [editingTx, setEditingTx] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingTx, setDeletingTx] = useState(null);
  const [confirmDeleting, setConfirmDeleting] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboardStats({
        month: selectedMonth,
        year: selectedYear,
        months: 6,
      });
      setStats(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshKey]);

  const handleEditSubmit = async (formData) => {
    if (!editingTx) return;
    setSavingEdit(true);
    try {
      await updateTransaction(editingTx._id, formData);
      toast.success('Transaction updated!');
      setEditingTx(null);
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update transaction.'));
      throw err;
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTx) return;
    setConfirmDeleting(true);
    try {
      await deleteTransaction(deletingTx._id);
      toast.success('Transaction deleted.');
      setDeletingTx(null);
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete transaction.'));
    } finally {
      setConfirmDeleting(false);
    }
  };

  const yearOptions = Array.from({ length: 5 }, (_, idx) => now.getFullYear() - 2 + idx);

  if (loading && !stats) {
    return <LoadingSpinner label="Loading your financial dashboard..." />;
  }

  const totals = stats?.totals || {
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    monthlySavings: 0,
    savingsRate: 0,
  };
  const budgetStatus = stats?.budgetStatus;
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting & Month Selector */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Hello, {firstName}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Here&apos;s your financial snapshot for{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {stats?.period?.label || 'this month'}
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Select month"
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
            aria-label="Select year"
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

      <ErrorBanner message={error} onRetry={fetchStats} />

      {/* Budget Alert Banner */}
      {budgetStatus && (budgetStatus.isExceeded || budgetStatus.isNearLimit) && (
        <div
          className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
            budgetStatus.isExceeded
              ? 'border-rose-200 bg-rose-50/90 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
              : 'border-amber-200 bg-amber-50/90 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">
                {budgetStatus.isExceeded
                  ? `Monthly budget exceeded by ${formatCurrency(
                      Math.abs(budgetStatus.remaining),
                      currency
                    )}`
                  : `You have used ${budgetStatus.percentage}% of your monthly budget`}
              </p>
              <p className="text-xs opacity-85">
                Spent {formatCurrency(budgetStatus.spent, currency)} of{' '}
                {formatCurrency(budgetStatus.amount, currency)} target for{' '}
                {stats?.period?.label}.
              </p>
            </div>
          </div>
          <Link
            to="/budget"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/80 px-3.5 py-2 text-xs font-semibold shadow-sm transition-colors hover:bg-white dark:bg-slate-900/60 dark:hover:bg-slate-900"
          >
            Manage Budget
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Balance"
          value={formatCurrency(totals.totalBalance, currency)}
          icon={Wallet}
          tone="brand"
          subtitle="All-time income minus expenses"
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(totals.totalIncome, currency)}
          icon={TrendingUp}
          tone="emerald"
          subtitle={`${formatCurrency(totals.monthlyIncome, currency)} this month`}
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(totals.totalExpenses, currency)}
          icon={TrendingDown}
          tone="rose"
          subtitle={`${formatCurrency(totals.monthlyExpenses, currency)} this month`}
        />
        <StatCard
          title="Monthly Savings"
          value={formatCurrency(totals.monthlySavings, currency)}
          icon={PiggyBank}
          tone={totals.monthlySavings >= 0 ? 'sky' : 'amber'}
          badge={
            totals.monthlyIncome > 0 ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  totals.monthlySavings >= 0
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                }`}
              >
                {totals.savingsRate}% rate
              </span>
            ) : null
          }
          subtitle={`${stats?.period?.label || 'Selected month'}`}
        />
      </div>

      {/* Budget Progress Snapshot */}
      {budgetStatus && (
        <div className="card p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {stats?.period?.label} Budget Progress
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatCurrency(budgetStatus.spent, currency)} spent of{' '}
                {formatCurrency(budgetStatus.amount, currency)}
              </p>
            </div>
            <Link
              to="/budget"
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Adjust Budget
            </Link>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetStatus.isExceeded
                  ? 'bg-rose-500'
                  : budgetStatus.isNearLimit
                  ? 'bg-amber-500'
                  : 'bg-brand-500'
              }`}
              style={{ width: `${Math.min(100, budgetStatus.percentage)}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{budgetStatus.percentage}% used</span>
            <span
              className={
                budgetStatus.isExceeded
                  ? 'font-semibold text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }
            >
              {budgetStatus.isExceeded
                ? `${formatCurrency(Math.abs(budgetStatus.remaining), currency)} over`
                : `${formatCurrency(budgetStatus.remaining, currency)} remaining`}
            </span>
          </div>
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Expense Overview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Spending trajectory across the last 6 months
              </p>
            </div>
          </div>
          <MonthlyOverviewChart
            data={stats?.monthlyTrend || []}
            currency={currency}
          />
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Income vs. Expenses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly cash flow comparison
              </p>
            </div>
          </div>
          <IncomeExpenseChart
            data={stats?.monthlyTrend || []}
            currency={currency}
          />
        </div>
      </div>

      {/* Category Breakdown & Quick Links */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Category-wise Expense Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Where your money went in {stats?.period?.label}
              </p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Full Analytics
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <CategoryPieChart
            data={stats?.categoryBreakdown || []}
            currency={currency}
          />
        </div>

        <div className="card flex flex-col justify-between p-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Monthly Highlights
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Quick insights from your real MongoDB records
            </p>

            <div className="mt-5 space-y-3.5">
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Top Spending Category
                </p>
                <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  {stats?.topCategory?.name || 'No expenses yet'}
                </p>
                {stats?.topCategory && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(stats.topCategory.value, currency)} (
                    {stats.topCategory.percentage}% of monthly spend)
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Transactions Logged
                </p>
                <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {totals.monthlyTxCount || 0}{' '}
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    this month ({totals.totalTransactionsCount || 0} total)
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Button variant="primary" size="sm" icon={Plus} onClick={openQuickAdd}>
              Add Entry
            </Button>
            <Link
              to="/budget"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {budgetStatus ? 'Edit Budget' : 'Set Budget'}
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Transactions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your latest recorded income and expense entries
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <TransactionTable
          transactions={stats?.recentTransactions || []}
          currency={currency}
          onEdit={setEditingTx}
          onDelete={setDeletingTx}
          emptyAction={
            <Button icon={Plus} size="sm" onClick={openQuickAdd}>
              Add First Transaction
            </Button>
          }
        />
      </div>

      <TransactionFormModal
        isOpen={Boolean(editingTx)}
        onClose={() => setEditingTx(null)}
        onSubmit={handleEditSubmit}
        initialData={editingTx}
        loading={savingEdit}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTx)}
        onClose={() => setDeletingTx(null)}
        onConfirm={handleDeleteConfirm}
        loading={confirmDeleting}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${deletingTx?.title}" (${formatCurrency(
          deletingTx?.amount,
          currency
        )})? This action cannot be undone.`}
      />
    </div>
  );
}
