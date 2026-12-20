import React from 'react';
import { useNavigate, Link, NavLink } from 'react-router-dom';
import { useExpenseStore } from './useExpenseStore';

const Header = () => {
  const navigate = useNavigate();
  const { user, userId, logout } = useExpenseStore();

  const handleAuthAction = () => {
    if (userId) {
      logout();
    }
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 shadow-sm">
      {/* Top Bar */}
      <div className="w-full py-4 px-6 md:px-12 bg-slate-900 text-white flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-black text-lg group-hover:bg-emerald-500 group-hover:text-white transition">
            ₹
          </div>
          <span className="text-xl md:text-2xl font-extrabold tracking-tight">
            Spend<span className="text-emerald-400">Wise</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {user && (
            <div className="hidden sm:flex items-center gap-2 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <NavLink
                className="text-xs font-medium text-slate-200"
                to={'/dashboard'}
              >
                {user.fullName}
              </NavLink>
            </div>
          )}

          <button
            onClick={handleAuthAction}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
              userId
                ? 'bg-slate-800 hover:bg-rose-600/90 text-slate-200 hover:text-white border border-slate-700 hover:border-rose-500'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
            }`}
          >
            {userId ? 'Logout' : 'Sign In'}
          </button>
        </div>
      </div>

      {/* Sub-Navigation Bar */}
      <nav className="w-full bg-white border-b border-slate-200 px-6">
        <div className="max-w-2xl mx-auto flex items-center justify-center gap-8 text-sm font-semibold">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `py-3 border-b-2 transition ${
                isActive
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`
            }
          >
            Add Expense
          </NavLink>
          <NavLink
            to="/expenses"
            className={({ isActive }) =>
              `py-3 border-b-2 transition flex items-center gap-1.5 ${
                isActive
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`
            }
          >
            Expense History
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `py-3 border-b-2 transition ${
                isActive
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`
            }
          >
            Dashboard
          </NavLink>
        </div>
      </nav>
    </header>
  );
};

export default Header;
