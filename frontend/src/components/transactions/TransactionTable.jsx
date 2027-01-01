import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  Receipt,
} from 'lucide-react';
import { CATEGORY_BADGE_CLASSES } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';

export function TransactionTable({
  transactions = [],
  currency = 'USD',
  onEdit,
  onDelete,
  showActions = true,
  emptyTitle = 'No transactions found',
  emptyDescription = 'Add your first income or expense record to see it here.',
  emptyAction,
}) {
  if (!transactions.length) {
    return (
      <EmptyState
        icon={Receipt}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
            <th className="px-5 py-3.5">Transaction</th>
            <th className="px-4 py-3.5">Category</th>
            <th className="px-4 py-3.5">Method</th>
            <th className="px-4 py-3.5">Date</th>
            <th className="px-4 py-3.5 text-right">Amount</th>
            {showActions && <th className="px-5 py-3.5 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const badgeClass =
              CATEGORY_BADGE_CLASSES[tx.category] ||
              CATEGORY_BADGE_CLASSES.Other;

            return (
              <tr
                key={tx._id}
                className="group transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isIncome
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900 dark:text-white">
                        {tx.title}
                      </p>
                      {tx.description && (
                        <p className="max-w-[240px] truncate text-xs text-slate-500 dark:text-slate-400">
                          {tx.description}
                        </p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                  >
                    {tx.category}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                  {tx.paymentMethod}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-500 dark:text-slate-400">
                  {formatDate(tx.date)}
                </td>
                <td
                  className={`whitespace-nowrap px-4 py-3.5 text-right font-bold tabular-nums ${
                    isIncome
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatCurrency(tx.amount, currency)}
                </td>
                {showActions && (
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit?.(tx)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
                        title="Edit transaction"
                        aria-label={`Edit ${tx.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(tx)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        title="Delete transaction"
                        aria-label={`Delete ${tx.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
