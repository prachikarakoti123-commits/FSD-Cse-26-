import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';

export function SpendingTrendChart({ data = [], currency = 'USD' }) {
  const { isDark } = useTheme();
  const hasValues = data.some(
    (item) => item.expense > 0 || item.income > 0 || item.savings !== 0
  );

  if (!hasValues) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No trend data yet"
        description="As you log transactions across months, your trends will appear here."
        compact
      />
    );
  }

  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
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
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <p className="mb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {label}
                  </p>
                  {payload.map((entry) => (
                    <div
                      key={entry.dataKey}
                      className="flex items-center justify-between gap-4 text-xs font-semibold"
                    >
                      <span style={{ color: entry.color }}>{entry.name}</span>
                      <span className="tabular-nums text-slate-800 dark:text-slate-100">
                        {formatCurrency(entry.value, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" />
          <Line
            type="monotone"
            dataKey="expense"
            name="Spending"
            stroke="#f43f5e"
            strokeWidth={2.5}
            dot={{ r: 3.5 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="income"
            name="Income"
            stroke="#10b981"
            strokeWidth={2.5}
            dot={{ r: 3.5 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="savings"
            name="Savings"
            stroke="#0d9488"
            strokeWidth={2.5}
            strokeDasharray="5 5"
            dot={{ r: 3.5 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
