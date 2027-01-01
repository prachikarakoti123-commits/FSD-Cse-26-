export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Education',
  'Travel',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Bonus',
  'Food',
  'Shopping',
  'Education',
  'Travel',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Other',
];

export const ALL_CATEGORIES = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
);

export const PAYMENT_METHODS = [
  'Cash',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
  'UPI',
  'Digital Wallet',
  'Other',
];

export const CURRENCIES = [
  { code: 'USD', label: 'USD ($) — US Dollar' },
  { code: 'EUR', label: 'EUR (€) — Euro' },
  { code: 'GBP', label: 'GBP (£) — British Pound' },
  { code: 'INR', label: 'INR (₹) — Indian Rupee' },
  { code: 'CAD', label: 'CAD ($) — Canadian Dollar' },
  { code: 'AUD', label: 'AUD ($) — Australian Dollar' },
  { code: 'JPY', label: 'JPY (¥) — Japanese Yen' },
];

export const CATEGORY_COLORS = {
  Food: '#f97316',
  Shopping: '#ec4899',
  Education: '#3b82f6',
  Travel: '#06b6d4',
  Entertainment: '#8b5cf6',
  Bills: '#ef4444',
  Healthcare: '#10b981',
  Other: '#64748b',
  Salary: '#0d9488',
  Freelance: '#14b8a6',
  Investment: '#0ea5e9',
  Bonus: '#22c55e',
};

export const CATEGORY_BADGE_CLASSES = {
  Food: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  Shopping: 'bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300',
  Education: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  Travel: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300',
  Entertainment: 'bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
  Bills: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  Healthcare: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  Other: 'bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300',
  Salary: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
  Freelance: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
  Investment: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  Bonus: 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300',
};

export const MONTH_OPTIONS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];
