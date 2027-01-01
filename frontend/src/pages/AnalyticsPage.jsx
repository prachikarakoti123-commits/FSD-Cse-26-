import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Award,
  CreditCard,
} from 'lucide-react';
import { getDashboardStats } from '../services/dashboardService';
import { useAuth } from '../hooks/useAuth';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { SpendingTrendChart } from '../components/charts/SpendingTrendChart';
import { WeeklySpendingChart } from '../components/charts/WeeklySpendingChart';
import { CategoryPieChart } from '../components/charts/CategoryPieChart';
import { IncomeExpenseChart } from '../components/charts/IncomeExpenseChart';
import { formatCurrency, getErrorMessage } from '../utils/formatters';
import { MONTH_OPTIONS, CATEGORY_COLORS } from '../utils/constants';

export default function AnalyticsPage() {
  const { currency } = useAuth();
  const { refreshKey } = useOutletContext();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [rangeMonths, setRangeMonths] = useState(6);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboardStats({
        month: selectedMonth,
        year: selectedYear,
        months: rangeMonths,
      });
      setStats(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load analytics data.'));
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear, rangeMonths]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics, refreshKey]);

  const yearOptions = Array.from({ length: 5 }, (_, idx) => now.getFullYear() - 2 + idx);

  if (loading && !stats) {
    return <LoadingSpinner label="Crunching your financial analytics..." />;
  }

  const totals = stats?.totals || {
    monthlyIncome: 0,
    monthlyExpenses: 0,
    monthlySavings: 0,
    savingsRate: 0,
  };
  const weeklyTotal = (stats?.weeklyOverview || []).reduce(
    (sum, d) => sum + d.expense,
    0
  );
  const avgDailySpend = weeklyTotal / 7;
  const categories = stats?.categoryBreakdown || [];
  const paymentBreakdown = stats?.paymentBreakdown || [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Financial Insights — {stats?.period?.label}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Explore spending trends, weekly pace, and category distributions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Range in months"
            value={rangeMonths}
            onChange={(e) => setRangeMonths(Number(e.target.value))}
            className="input-field w-32 py-2"
          >
            <option value={3}>Last 3 Mo</option>
            <option value={6}>Last 6 Mo</option>
            <option value={12}>Last 12 Mo</option>
          </select>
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

      <ErrorBanner message={error} onRetry={fetchAnalytics} />

      {/* Monthly Financial Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Monthly Income"
          value={formatCurrency(totals.monthlyIncome, currency)}
          icon={TrendingUp}
          tone="emerald"
          subtitle={`Recorded in ${stats?.period?.label}`}
        />
        <StatCard
          title="Monthly Spending"
          value={formatCurrency(totals.monthlyExpenses, currency)}
          icon={TrendingDown}
          tone="rose"
          subtitle={`Avg ${formatCurrency(avgDailySpend, currency)}/day (7-day)`}
        />
        <StatCard
          title="Net Savings"
          value={formatCurrency(totals.monthlySavings, currency)}
          icon={PiggyBank}
          tone={totals.monthlySavings >= 0 ? 'brand' : 'amber'}
          subtitle={`Savings rate: ${totals.savingsRate}%`}
        />
        <StatCard
          title="Top Category"
          value={stats?.topCategory?.name || '—'}
          icon={Award}
          tone="sky"
          subtitle={
            stats?.topCategory
              ? `${formatCurrency(stats.topCategory.value, currency)} (${stats.topCategory.percentage}%)`
              : 'No expenses logged'
          }
        />
      </div>

      {/* Monthly Spending Trend */}
      <div className="card p-5">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Monthly Spending Trends
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track income, expenses, and net savings over the past {rangeMonths} months
          </p>
        </div>
        <SpendingTrendChart
          data={stats?.monthlyTrend || []}
          currency={currency}
        />
      </div>

      {/* Weekly Spending & Income vs Expense */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Weekly Spending Overview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily expenses across the last 7 days of this period
              </p>
            </div>
            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600 tabular-nums dark:bg-orange-500/15 dark:text-orange-300">
              {formatCurrency(weeklyTotal, currency)} total
            </span>
          </div>
          <WeeklySpendingChart
            data={stats?.weeklyOverview || []}
            currency={currency}
          />
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Income vs. Expense Comparison
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Side-by-side comparison for the last {rangeMonths} months
            </p>
          </div>
          <IncomeExpenseChart
            data={stats?.monthlyTrend || []}
            currency={currency}
          />
        </div>
      </div>

      {/* Category Breakdown & Payment Methods */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Category-wise Expense Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Interactive share of expenses by category in {stats?.period?.label}
            </p>
          </div>
          <CategoryPieChart data={categories} currency={currency} />
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Payment Methods
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Expenses grouped by payment channel
            </p>
          </div>

          {!paymentBreakdown.length ? (
            <EmptyState
              icon={CreditCard}
              title="No payment data"
              description="Expenses added this month will appear grouped by method."
              compact
            />
          ) : (
            <div className="space-y-3">
              {paymentBreakdown.map((pm) => {
                const share =
                  totals.monthlyExpenses > 0
                    ? Math.round((pm.value / totals.monthlyExpenses) * 100)
                    : 0;
                return (
                  <div key={pm.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {pm.name}{' '}
                        <span className="font-normal text-slate-400">
                          ({pm.count})
                        </span>
                      </span>
                      <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(pm.value, currency)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-brand-500 transition-all duration-300"
                        style={{ width: `${Math.min(100, share)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Detailed Category Table */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Monthly Financial Summary by Category
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Exact spending totals for {stats?.period?.label}
          </p>
        </div>
        {!categories.length ? (
          <EmptyState
            title="No expense categories to summarize"
            description="Record some expenses in this month to view the breakdown table."
            compact
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-5 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Transactions</th>
                  <th className="px-4 py-3 text-right">Total Spent</th>
                  <th className="px-5 py-3 text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {categories.map((cat) => (
                  <tr key={cat.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3 font-semibold text-slate-800 dark:text-slate-100">
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{
                            backgroundColor: CATEGORY_COLORS[cat.name] || '#64748b',
                          }}
                        />
                        {cat.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-500 dark:text-slate-400">
                      {cat.count}
                    </td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(cat.value, currency)}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                      {cat.percentage}%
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
