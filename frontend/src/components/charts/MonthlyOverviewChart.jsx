import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';

export function MonthlyOverviewChart({ data = [], currency = 'USD' }) {
  const { isDark } = useTheme();
  const hasValues = data.some((item) => item.expense > 0);

  if (!hasValues) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No monthly expenses yet"
        description="Log expenses to visualize your monthly spending overview."
        compact
      />
    );
  }

  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
            </linearGradient>
          </defs>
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
                  <p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {label}
                  </p>
                  <p className="text-sm font-bold text-brand-600 dark:text-brand-400">
                    Expenses: {formatCurrency(payload[0].value, currency)}
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="expense"
            stroke="#0d9488"
            strokeWidth={2.5}
            fill="url(#expenseGradient)"
            activeDot={{ r: 5, strokeWidth: 0, fill: '#0d9488' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
