import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Scale,
} from 'lucide-react';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../services/transactionService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useDebounce } from '../hooks/useDebounce';
import { Button } from '../components/common/Button';
import { Select } from '../components/common/Select';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { TransactionFilters } from '../components/transactions/TransactionFilters';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { TransactionFormModal } from '../components/transactions/TransactionFormModal';
import { formatCurrency, formatDate, getErrorMessage } from '../utils/formatters';

const DEFAULT_FILTERS = {
  search: '',
  type: 'all',
  category: 'all',
  paymentMethod: 'all',
  startDate: '',
  endDate: '',
  minAmount: '',
  maxAmount: '',
  sort: 'date_desc',
};

export default function TransactionsPage() {
  const { currency } = useAuth();
  const toast = useToast();
  const { refreshKey, triggerRefresh } = useOutletContext();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(filters.search, 300);

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 15 });
  const [summary, setSummary] = useState({ income: 0, expense: 0, net: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deletingTx, setDeletingTx] = useState(null);
  const [confirmDeleting, setConfirmDeleting] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getTransactions({
        search: debouncedSearch,
        type: filters.type,
        category: filters.category,
        paymentMethod: filters.paymentMethod,
        startDate: filters.startDate,
        endDate: filters.endDate,
        minAmount: filters.minAmount,
        maxAmount: filters.maxAmount,
        sort: filters.sort,
        page,
        limit: 15,
      });
      setTransactions(res.data.transactions);
      setPagination(res.data.pagination);
      setSummary(res.data.summary);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load transactions.'));
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    filters.type,
    filters.category,
    filters.paymentMethod,
    filters.startDate,
    filters.endDate,
    filters.minAmount,
    filters.maxAmount,
    filters.sort,
    page,
  ]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions, refreshKey]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const openAddModal = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editingTx) {
        await updateTransaction(editingTx._id, formData);
        toast.success('Transaction updated successfully.');
      } else {
        await createTransaction(formData);
        toast.success('Transaction added successfully.');
      }
      setModalOpen(false);
      setEditingTx(null);
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save transaction.'));
      throw err;
    } finally {
      setSaving(false);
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
      toast.error(getErrorMessage(err, 'Failed to delete transaction.'));
    } finally {
      setConfirmDeleting(false);
    }
  };

  const handleExportCSV = () => {
    if (!transactions.length) {
      toast.info('No transactions to export.');
      return;
    }
    const headers = ['Date', 'Title', 'Type', 'Category', 'Payment Method', 'Amount', 'Description'];
    const escapeCSV = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = transactions.map((tx) => [
      escapeCSV(formatDate(tx.date)),
      escapeCSV(tx.title),
      escapeCSV(tx.type),
      escapeCSV(tx.category),
      escapeCSV(tx.paymentMethod),
      tx.type === 'expense' ? -tx.amount : tx.amount,
      escapeCSV(tx.description),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spendwise-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Exported current view to CSV.');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Actions */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{pagination.total}</span> matching{' '}
            {pagination.total === 1 ? 'record' : 'records'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            id="tx-sort"
            aria-label="Sort transactions"
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="w-44 py-2"
            options={[
              { value: 'date_desc', label: 'Newest First' },
              { value: 'date_asc', label: 'Oldest First' },
              { value: 'amount_desc', label: 'Highest Amount' },
              { value: 'amount_asc', label: 'Lowest Amount' },
            ]}
          />
          <Button variant="secondary" icon={Download} onClick={handleExportCSV}>
            Export CSV
          </Button>
          <Button icon={Plus} onClick={openAddModal}>
            New Entry
          </Button>
        </div>
      </div>

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Filtered Income</p>
            <p className="text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatCurrency(summary.income, currency)}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <TrendingDown className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Filtered Expenses</p>
            <p className="text-lg font-bold tabular-nums text-rose-600 dark:text-rose-400">
              {formatCurrency(summary.expense, currency)}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Net Cash Flow</p>
            <p
              className={`text-lg font-bold tabular-nums ${
                summary.net >= 0
                  ? 'text-slate-900 dark:text-white'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {formatCurrency(summary.net, currency)}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <TransactionFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        showAdvanced={showAdvanced}
        onToggleAdvanced={() => setShowAdvanced((v) => !v)}
      />

      <ErrorBanner message={error} onRetry={fetchTransactions} />

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Fetching transactions..." />
        ) : (
          <TransactionTable
            transactions={transactions}
            currency={currency}
            onEdit={openEditModal}
            onDelete={setDeletingTx}
            emptyTitle="No matching transactions"
            emptyDescription="Try adjusting your search or filters, or add a new transaction."
            emptyAction={
              <Button icon={Plus} size="sm" onClick={openAddModal}>
                Add Transaction
              </Button>
            }
          />
        )}

        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 text-sm dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Page <span className="font-semibold text-slate-800 dark:text-slate-200">{pagination.page}</span> of{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">{pagination.pages}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={ChevronLeft}
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page >= pagination.pages}
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <TransactionFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingTx}
        loading={saving}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTx)}
        onClose={() => setDeletingTx(null)}
        onConfirm={handleDeleteConfirm}
        loading={confirmDeleting}
        title="Delete Transaction"
        message={`Are you sure you want to permanently delete "${deletingTx?.title}" (${formatCurrency(
          deletingTx?.amount,
          currency
        )})?`}
      />
    </div>
  );
}
