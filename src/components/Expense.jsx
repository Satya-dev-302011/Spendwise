import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useExpenseStore } from './useExpenseStore';
import { CiSearch } from 'react-icons/ci';
import { MdAssignmentLate } from 'react-icons/md';

const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Entertainment',
  'Utilities',
  'Shopping',
  'Electronics',
  'Cosmetics',
  'Snack',
  'Furniture',
  'Cloths',
];

const CATEGORY_COLORS = {
  'food & dining': 'bg-amber-100 text-amber-800 border-amber-200',
  transportation: 'bg-sky-100 text-sky-800 border-sky-200',
  entertainment: 'bg-purple-100 text-purple-800 border-purple-200',
  utilities: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  shopping: 'bg-pink-100 text-pink-800 border-pink-200',
  electronics: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  cosmetics: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
  snack: 'bg-orange-100 text-orange-800 border-orange-200',
  furniture: 'bg-teal-100 text-teal-800 border-teal-200',
  cloths: 'bg-rose-100 text-rose-800 border-rose-200',
};

const formatMoney = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getExpenseDate = (expense) => {
  const date = new Date(expense.createdAt || expense.id);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDayLabel = (date) => {
  if (!date) return 'Unknown date';

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (date) =>
  date
    ? date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Unknown time';

export default function Expense() {
  const navigate = useNavigate();

  const {
    userId,
    expenses = [],
    isLoading,
    error,
    fetchExpenses,
    deleteExpense,
    updateExpense,
  } = useExpenseStore();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    item: '',
    price: '',
    category: '',
  });
  const [editError, setEditError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    fetchExpenses();
  }, [userId, navigate, fetchExpenses]);

  const handleStartEdit = (expense) => {
    setEditingId(expense.id);
    setEditForm({
      item: expense.item || '',
      price: String(expense.price ?? ''),
      category: expense.category?.toLowerCase() || '',
    });
    setEditError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditError('');
  };

  const handleSaveEdit = async (expenseId) => {
    if (editForm.item.trim().length < 2) {
      setEditError('Item name must be at least 2 characters.');
      return;
    }

    const numPrice = Number(editForm.price);

    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setEditError('Enter a valid amount greater than 0.');
      return;
    }

    if (!editForm.category) {
      setEditError('Select a category.');
      return;
    }

    setIsSaving(true);
    setEditError('');

    try {
      const success = await updateExpense(expenseId, {
        item: editForm.item.trim(),
        price: numPrice,
        category: editForm.category,
      });

      if (success) {
        setEditingId(null);
      } else {
        setEditError('Could not update the expense. Please try again.');
      }
    } catch {
      setEditError('Could not update the expense. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = (expense) => {
    if (window.confirm(`Delete "${expense.item}" (₹${expense.price})?`)) {
      deleteExpense(expense.id);
    }
  };

  const query = searchQuery.trim().toLowerCase();

  const filteredExpenses = expenses.filter((expense) => {
    const category = expense.category?.toLowerCase() || '';

    const matchesCategory =
      selectedCategory === 'all' || category === selectedCategory;

    const day = formatDayLabel(getExpenseDate(expense)).toLowerCase();

    const matchesSearch =
      !query ||
      (expense.item || '').toLowerCase().includes(query) ||
      category.includes(query) ||
      String(expense.price).includes(query) ||
      day.includes(query);

    return matchesCategory && matchesSearch;
  });

  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    const timeA = getExpenseDate(a)?.getTime() ?? 0;
    const timeB = getExpenseDate(b)?.getTime() ?? 0;

    if (sortBy === 'oldest') return timeA - timeB;
    if (sortBy === 'highest') return Number(b.price) - Number(a.price);
    if (sortBy === 'lowest') return Number(a.price) - Number(b.price);

    return timeB - timeA;
  });

  const groupedByDay = sortedExpenses.reduce((groups, expense) => {
    const date = getExpenseDate(expense);
    const dayKey = date
      ? `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
      : 'unknown';

    if (!groups[dayKey]) {
      groups[dayKey] = {
        label: formatDayLabel(date),
        items: [],
        dayTotal: 0,
      };
    }

    groups[dayKey].items.push(expense);
    groups[dayKey].dayTotal += Number(expense.price) || 0;

    return groups;
  }, {});

  const grandTotal = sortedExpenses.reduce(
    (sum, expense) => sum + (Number(expense.price) || 0),
    0
  );

  const filterPills = ['all', ...CATEGORIES.map((c) => c.toLowerCase())];
  const hasFilters = Boolean(query) || selectedCategory !== 'all';

  return (
    <div className="max-w-3xl mx-auto mt-8 px-4 pb-12 font-sans">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-8 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Expense History
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Showing {sortedExpenses.length} of {expenses.length} transactions
          </p>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 px-4 py-3 rounded-xl sm:text-right">
          <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-400 block">
            {hasFilters ? 'Filtered Total' : 'Total Spent'}
          </span>
          <span className="text-2xl font-extrabold text-white">
            ₹{formatMoney(grandTotal)}
          </span>
        </div>
      </div>

      {/* Store error */}
      {error && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* Search, sort and filters */}
      {expenses.length > 0 && (
        <div className="flex flex-col gap-3 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <CiSearch />
              </span>

              <input
                type="search"
                aria-label="Search expenses"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item, category, price, or day..."
                className="w-full bg-white border border-slate-200 pl-10 pr-16 py-2.5 rounded-xl text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 shadow-sm"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md"
                >
                  Clear
                </button>
              )}
            </div>

            <select
              aria-label="Sort expenses"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-emerald-500 shadow-sm"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
            {filterPills.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading state */}
      {isLoading && expenses.length === 0 ? (
        <div className="py-16 flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500">
            Loading your transactions...
          </p>
        </div>
      ) : sortedExpenses.length === 0 ? (
        /* Empty state */
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
          <p className="text-4xl mb-3 flex items-center justify-center">
            <MdAssignmentLate />
          </p>
          <h2 className="text-lg font-bold text-slate-800">
            {hasFilters
              ? 'No matching expenses found'
              : 'No expenses recorded yet'}
          </h2>
          <p className="text-sm text-slate-500 mt-2 mb-5">
            {hasFilters
              ? 'Try changing your search or category.'
              : 'Add an expense to start tracking your spending.'}
          </p>

          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold px-4 py-2.5 rounded-xl"
            >
              Reset Search & Filters
            </button>
          ) : (
            <Link
              to="/add-expense"
              className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl"
            >
              + Add Your First Expense
            </Link>
          )}
        </div>
      ) : (
        /* Expense groups */
        <div className="space-y-6">
          {Object.entries(groupedByDay).map(([day, group]) => (
            <section key={day}>
              <div className="flex items-center justify-between gap-3 mb-3">
                <h2 className="text-sm font-bold text-slate-700">
                  {group.label}
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  Day Total: ₹{formatMoney(group.dayTotal)}
                </span>
              </div>

              <div className="space-y-3">
                {group.items.map((expense) => {
                  const badgeStyle =
                    CATEGORY_COLORS[expense.category?.toLowerCase()] ||
                    'bg-slate-100 text-slate-700 border-slate-200';

                  if (editingId === expense.id) {
                    return (
                      <div
                        key={expense.id}
                        className="bg-white border border-emerald-300 rounded-2xl p-4 shadow-sm space-y-3"
                      >
                        <h3 className="font-bold text-slate-800">
                          Edit Expense
                        </h3>

                        <label className="block text-sm text-slate-700">
                          Item name
                          <input
                            value={editForm.item}
                            onChange={(e) =>
                              setEditForm({ ...editForm, item: e.target.value })
                            }
                            className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2"
                          />
                        </label>

                        <label className="block text-sm text-slate-700">
                          Amount (₹)
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={editForm.price}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                price: e.target.value,
                              })
                            }
                            className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2"
                          />
                        </label>

                        <label className="block text-sm text-slate-700">
                          Category
                          <select
                            value={editForm.category}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                category: e.target.value,
                              })
                            }
                            className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2"
                          >
                            <option value="">Select category</option>
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat.toLowerCase()}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </label>

                        {editError && (
                          <p role="alert" className="text-sm text-rose-600">
                            {editError}
                          </p>
                        )}

                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleSaveEdit(expense.id)}
                            className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-50"
                          >
                            {isSaving ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={handleCancelEdit}
                            className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <article
                      key={expense.id}
                      className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold text-slate-800">
                            {expense.item}
                          </h3>

                          <span
                            className={`inline-block mt-2 px-2.5 py-1 rounded-full border text-xs font-semibold capitalize ${badgeStyle}`}
                          >
                            {expense.category || 'Uncategorized'}
                          </span>

                          <p className="text-xs text-slate-500 mt-2">
                            {formatTime(getExpenseDate(expense))}
                          </p>
                        </div>

                        <p className="text-lg font-extrabold text-slate-900">
                          ₹{formatMoney(expense.price)}
                        </p>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(expense)}
                          className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(expense)}
                          className="text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg"
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
