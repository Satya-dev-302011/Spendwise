import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-emerald-950 text-emerald-100 border-t border-emerald-800/60 font-sans">
      <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Brand & Tagline */}
        <div className="flex flex-col items-center sm:items-start gap-1">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 font-black text-sm">
              ₹
            </span>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Spend<span className="text-emerald-400">Wise</span>
            </span>
          </Link>
          <p className="text-xs text-emerald-300/70">
            Track daily expenses with clarity and control.
          </p>
        </div>

        {/* Quick Navigation Links */}
        <nav className="flex items-center gap-6 text-xs font-semibold text-emerald-200/90">
          <Link to="/" className="hover:text-white transition">
            Add Expense
          </Link>
          <Link to="/expenses" className="hover:text-white transition">
            History
          </Link>
          <Link to="/dashboard" className="hover:text-white transition">
            Dashboard
          </Link>
        </nav>

        {/* Copyright */}
        <p className="text-xs text-emerald-400/70">
          © {currentYear} SpendWise. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
