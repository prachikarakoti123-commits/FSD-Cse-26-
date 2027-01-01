import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { CalendarDays } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';

export function WeeklySpendingChart({ data = [], currency = 'USD' }) {
  const { isDark } = useTheme();
  const hasValues = data.some((item) => item.expense > 0 || item.income > 0);

  if (!hasValues) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="No activity in this 7-day window"
        description="Log transactions to track your daily spending pace."
        compact
      />
    );
  }

  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: tickColor, fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: tickColor, fontSize: 12 }}
            tickFormatter={(v) => formatCompactCurrency(v, currency)}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {label}
                  </p>
                  <p className="text-sm font-bold text-orange-500 tabular-nums">
                    Spent: {formatCurrency(payload[0].value, currency)}
                  </p>
                </div>
              );
            }}
          />
          <Bar
            dataKey="expense"
            name="Spending"
            fill="#f97316"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
