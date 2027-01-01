import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { ALL_CATEGORIES, PAYMENT_METHODS } from '../../utils/constants';

export function TransactionFilters({
  filters,
  onChange,
  onReset,
  showAdvanced,
  onToggleAdvanced,
}) {
  const hasActiveFilters =
    filters.search ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.paymentMethod !== 'all' ||
    filters.startDate ||
    filters.endDate ||
    filters.minAmount ||
    filters.maxAmount;

  return (
    <div className="card p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex-1">
          <Input
            id="filter-search"
            icon={Search}
            placeholder="Search by title, description, category..."
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
          <Select
            id="filter-type"
            aria-label="Filter by type"
            value={filters.type}
            onChange={(e) => onChange('type', e.target.value)}
            className="sm:w-36"
            options={[
              { value: 'all', label: 'All Types' },
              { value: 'expense', label: 'Expenses' },
              { value: 'income', label: 'Income' },
            ]}
          />
          <Select
            id="filter-category"
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
            className="sm:w-40"
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>

          <Button
            variant={showAdvanced ? 'primary' : 'secondary'}
            icon={SlidersHorizontal}
            onClick={onToggleAdvanced}
            className="col-span-2 sm:col-span-1"
          >
            Filters
          </Button>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              icon={RotateCcw}
              onClick={onReset}
              className="col-span-2 sm:col-span-1"
              title="Reset all filters"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {showAdvanced && (
        <div className="animate-fade-in mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800">
          <Input
            id="filter-start-date"
            type="date"
            label="From Date"
            value={filters.startDate}
            onChange={(e) => onChange('startDate', e.target.value)}
          />
          <Input
            id="filter-end-date"
            type="date"
            label="To Date"
            value={filters.endDate}
            onChange={(e) => onChange('endDate', e.target.value)}
          />
          <Input
            id="filter-min-amount"
            type="number"
            min="0"
            step="0.01"
            label="Min Amount"
            placeholder="0.00"
            value={filters.minAmount}
            onChange={(e) => onChange('minAmount', e.target.value)}
          />
          <Input
            id="filter-max-amount"
            type="number"
            min="0"
            step="0.01"
            label="Max Amount"
            placeholder="Any"
            value={filters.maxAmount}
            onChange={(e) => onChange('maxAmount', e.target.value)}
          />
          <Select
            id="filter-payment"
            label="Payment Method"
            value={filters.paymentMethod}
            onChange={(e) => onChange('paymentMethod', e.target.value)}
          >
            <option value="all">All Methods</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </Select>
        </div>
      )}
    </div>
  );
}
