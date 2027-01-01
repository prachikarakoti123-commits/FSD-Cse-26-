const TONE_MAP = {
  brand:
    'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
  emerald:
    'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  amber:
    'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'brand',
  badge,
}) {
  return (
    <div className="card card-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              TONE_MAP[tone] || TONE_MAP.brand
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtitle || badge) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          {badge}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
