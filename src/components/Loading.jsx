import React from 'react';

export default function Loading({ message = 'Loading your data...' }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 font-sans">
      <div className="w-12 h-12 border-4 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
      <p className="text-sm font-semibold text-gray-600 animate-pulse">
        {message}
      </p>
    </div>
  );
}
