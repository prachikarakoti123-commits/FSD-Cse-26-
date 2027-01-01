import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';

export function CategoryPieChart({ data = [], currency = 'USD', showLegendList = true }) {
  if (!data.length) {
    return (
      <EmptyState
        icon={PieIcon}
        title="No category breakdown yet"
        description="Add expenses for this month to see how spending splits across categories."
        compact
      />
    );
  }

  return (
    <div className={showLegendList ? 'grid grid-cols-1 items-center gap-4 md:grid-cols-2' : ''}>
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={90}
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={CATEGORY_COLORS[entry.name] || '#64748b'}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0].payload;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {item.name}
                    </p>
                    <p className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                      {formatCurrency(item.value, currency)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.percentage}% of total ({item.count}{' '}
                      {item.count === 1 ? 'item' : 'items'})
                    </p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {showLegendList && (
        <div className="max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
          {data.map((item) => (
            <div key={item.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: CATEGORY_COLORS[item.name] || '#64748b',
                    }}
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {item.name}
                  </span>
                </div>
                <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatCurrency(item.value, currency)}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, item.percentage)}%`,
                    backgroundColor: CATEGORY_COLORS[item.name] || '#64748b',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
