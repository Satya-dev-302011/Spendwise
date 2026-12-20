import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useExpenseStore } from './useExpenseStore';

const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Entertainment',
  'Utilities',
  'Shopping',
  'Electronics',
  'Cosmatics',
  'Snack',
  'Furniture',
  'Cloths',
];

export default function Home() {
  const navigate = useNavigate();
  const {
    userId,
    expenses,
    isLoading,
    error,
    clearError,
    fetchExpenses,
    addExpense,
  } = useExpenseStore();

  const [formData, setFormData] = useState({
    item: '',
    price: '',
    category: '',
  });
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (userId) {
      fetchExpenses();
    }
  }, [userId, fetchExpenses]);

  const totalExpense = expenses.reduce(
    (sum, entry) => sum + parseFloat(entry.price || 0),
    0
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (error) clearError();
    if (showSuccess) setShowSuccess(false);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.item.trim()) {
      newErrors.item = 'Item name is required.';
    } else if (formData.item.trim().length < 2) {
      newErrors.item = 'Item name must be at least 2 characters.';
    }

    const numericPrice = Number(formData.price);
    if (!formData.price) {
      newErrors.price = 'Amount is required.';
    } else if (isNaN(numericPrice) || numericPrice <= 0) {
      newErrors.price = 'Enter a valid amount greater than 0.';
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      navigate('/login');
      return;
    }

    if (!validateForm()) return;

    const success = await addExpense(formData);
    if (success) {
      setFormData({ item: '', price: '', category: '' });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 px-4 font-sans">
      {/* Balance Summary Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-8 rounded-2xl shadow-lg mb-6">
        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-emerald-500/10 blur-2xl" />
        <p className="text-xs uppercase tracking-widest font-semibold text-emerald-300/90 mb-1">
          Total Spent
        </p>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-emerald-400">₹</span>
          <span className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            {totalExpense.toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-3">
          Across {expenses.length} recorded{' '}
          {expenses.length === 1 ? 'transaction' : 'transactions'}
        </p>
      </div>

      {/* Form Card */}
      <div className="p-6 sm:p-7 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-4">
          Record New Expense
        </h2>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {showSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-semibold">
            ✓ Expense added successfully!
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          {/* Item Field */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="item"
              className="text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Expense Title
            </label>
            <input
              type="text"
              id="item"
              name="item"
              value={formData.item}
              onChange={handleChange}
              placeholder="e.g., Groceries, Metro Ticket"
              className={`border p-3 rounded-xl text-sm outline-none transition ${
                errors.item
                  ? 'border-rose-400 bg-rose-50/50'
                  : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
            {errors.item && (
              <span className="text-xs text-rose-600 font-medium">
                {errors.item}
              </span>
            )}
          </div>

          {/* Price Field */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="price"
              className="text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Amount (₹)
            </label>
            <input
              type="number"
              step="0.01"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="0.00"
              className={`border p-3 rounded-xl text-sm outline-none transition ${
                errors.price
                  ? 'border-rose-400 bg-rose-50/50'
                  : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
            {errors.price && (
              <span className="text-xs text-rose-600 font-medium">
                {errors.price}
              </span>
            )}
          </div>

          {/* Category Field */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="category"
              className="text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Category
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={`border p-3 rounded-xl text-sm outline-none transition ${
                errors.category
                  ? 'border-rose-400 bg-rose-50/50'
                  : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            >
              <option value="">Select a category...</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat.toLowerCase()}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <span className="text-xs text-rose-600 font-medium">
                {errors.category}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-sm font-bold rounded-xl shadow-sm transition cursor-pointer"
          >
            {isLoading ? 'Saving Transaction...' : '+ Add Expense'}
          </button>
        </form>

        {userId && expenses.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <Link
              to="/expenses"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 transition"
            >
              View Day-Wise Breakdown ({expenses.length}) →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
