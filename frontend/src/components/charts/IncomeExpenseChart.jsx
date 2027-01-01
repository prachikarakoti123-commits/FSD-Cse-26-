import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { BarChart2 } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';

export function IncomeExpenseChart({ data = [], currency = 'USD', height = 270 }) {
  const { isDark } = useTheme();
  const hasValues = data.some((item) => item.income > 0 || item.expense > 0);

  if (!hasValues) {
    return (
      <EmptyState
        icon={BarChart2}
        title="No comparison data yet"
        description="Add both income and expense entries to compare your cash flow."
        compact
      />
    );
  }

  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 0 }} barGap={6}>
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
            cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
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
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            iconType="circle"
          />
          <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
          <Bar dataKey="expense" name="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
