import { useCallback, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { TransactionFormModal } from '../transactions/TransactionFormModal';
import { createTransaction } from '../../services/transactionService';
import { useToast } from '../../hooks/useToast';
import { getErrorMessage } from '../../utils/formatters';

const PAGE_META = {
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'Track your balance, spending habits, and monthly savings at a glance.',
  },
  '/transactions': {
    title: 'Transactions',
    subtitle: 'Manage, search, filter, and organize all your income and expenses.',
  },
  '/analytics': {
    title: 'Analytics',
    subtitle: 'Interactive charts revealing your monthly, weekly, and category trends.',
  },
  '/budget': {
    title: 'Monthly Budget',
    subtitle: 'Set spending targets and stay ahead of your financial goals.',
  },
  '/profile': {
    title: 'Profile & Settings',
    subtitle: 'Manage your account details, preferred currency, and security.',
  },
};

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const location = useLocation();
  const toast = useToast();

  const meta = PAGE_META[location.pathname] || {
    title: 'SpendWise',
    subtitle: 'Personal Expense Tracker',
  };

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleQuickAddSubmit = async (formData) => {
    setSubmitting(true);
    try {
      await createTransaction(formData);
      toast.success(
        `${formData.type === 'income' ? 'Income' : 'Expense'} added successfully!`
      );
      setIsQuickAddOpen(false);
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add transaction.'));
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          onQuickAdd={() => setIsQuickAddOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet
            context={{
              refreshKey,
              triggerRefresh,
              openQuickAdd: () => setIsQuickAddOpen(true),
            }}
          />
        </main>
      </div>

      <TransactionFormModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onSubmit={handleQuickAddSubmit}
        loading={submitting}
      />
    </div>
  );
}
