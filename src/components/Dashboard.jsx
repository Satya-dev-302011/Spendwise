import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useExpenseStore } from './useExpenseStore';

const BAR_COLORS = {
  'food & dining': 'bg-amber-500',
  transportation: 'bg-sky-500',
  entertainment: 'bg-purple-500',
  utilities: 'bg-indigo-500',
  shopping: 'bg-pink-500',
  other: 'bg-slate-500',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, userId, expenses, isLoading, fetchExpenses, logout } =
    useExpenseStore();

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }
    fetchExpenses();
  }, [userId, navigate, fetchExpenses]);

  // 1. Core Financial Metrics
  const totalSpent = expenses.reduce(
    (sum, item) => sum + parseFloat(item.price || 0),
    0
  );

  const todayString = new Date().toDateString();
  const todaySpent = expenses
    .filter((item) => {
      const d = item.createdAt ? new Date(item.createdAt) : new Date(item.id);
      return d.toDateString() === todayString;
    })
    .reduce((sum, item) => sum + parseFloat(item.price || 0), 0);

  const avgExpense = expenses.length > 0 ? totalSpent / expenses.length : 0;

  // 2. Category Breakdown Calculation
  const categoryTotals = expenses.reduce((acc, item) => {
    const cat = (item.category || 'other').toLowerCase();
    acc[cat] = (acc[cat] || 0) + parseFloat(item.price || 0);
    return acc;
  }, {});

  const sortedCategories = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const topCategory = sortedCategories[0] || null;
  const recentExpenses = expenses.slice(0, 5);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (isLoading && expenses.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 font-sans">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500">
          Building your dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4 pb-12 font-sans">
      {/* User Profile Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-8 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 text-2xl font-extrabold uppercase">
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {user?.fullName || 'User Dashboard'}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm"
          >
            + New Expense
          </Link>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Spent
          </span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-xs text-slate-500 mt-1 block">
            {expenses.length} total entries
          </span>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Spent Today
          </span>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            ₹{todaySpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-xs text-slate-500 mt-1 block">Current day</span>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Avg. Transaction
          </span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹
            {avgExpense.toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <span className="text-xs text-slate-500 mt-1 block">
            Per expense item
          </span>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Top Category
          </span>
          <p className="text-xl font-extrabold text-slate-900 mt-1 capitalize truncate">
            {topCategory ? topCategory.category : '—'}
          </p>
          <span className="text-xs text-emerald-600 font-semibold mt-1 block">
            {topCategory
              ? `${topCategory.percentage.toFixed(0)}% of spending`
              : 'No data yet'}
          </span>
        </div>
      </div>

      {/* Main Grid: Category Breakdown + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution Card */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm">
          <h2 className="text-base font-extrabold text-slate-800 mb-4">
            Spending by Category
          </h2>

          {sortedCategories.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              Add expenses to see your category breakdown.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {sortedCategories.map(({ category, amount, percentage }) => {
                const barColor = BAR_COLORS[category] || BAR_COLORS.other;
                return (
                  <div key={category} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="capitalize text-slate-700">
                        {category}
                      </span>
                      <span className="text-slate-900">
                        ₹
                        {amount.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                        })}{' '}
                        <span className="text-slate-400 font-medium">
                          ({percentage.toFixed(1)}%)
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Transactions Card */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-slate-800">
                Recent Transactions
              </h2>
              <Link
                to="/expenses"
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                View All →
              </Link>
            </div>

            {recentExpenses.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No recent transactions to display.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentExpenses.map((item) => (
                  <li
                    key={item.id}
                    className="py-3 flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-bold text-slate-800 capitalize">
                        {item.item}
                      </p>
                      <p className="text-xs text-slate-400 capitalize">
                        {item.category}
                      </p>
                    </div>
                    <span className="font-extrabold text-slate-900">
                      ₹
                      {parseFloat(item.price).toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
