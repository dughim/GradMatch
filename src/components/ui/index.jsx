import React from 'react';

export function Button({ children, onClick, kind = 'primary', className = '', disabled = false }) {
  const styles = {
    primary: 'bg-gold text-navy hover:bg-amber-400 shadow-sm',
    outline: 'border border-slate-300 bg-white text-navy hover:bg-slate-50',
    dark: 'bg-navy text-white hover:bg-navy2',
    ghost: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
  };

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-40 ${styles[kind]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Pill({ children, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
    amber: 'bg-amber-100 text-amber-800',
    gray: 'bg-slate-100 text-slate-600',
    red: 'bg-red-100 text-red-700',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`rounded-xl border border-slate-200 bg-white shadow-soft ${className}`}>{children}</div>;
}

export function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-navy">{label}</span>
      {children}
    </label>
  );
}

export function Input({ className = '', ...props }) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${className}`}
    />
  );
}

export function Select({ children, ...props }) {
  return (
    <select
      {...props}
      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    >
      {children}
    </select>
  );
}

export function Avatar({ name, size = 'md' }) {
  const dimensions = {
    lg: 'h-14 w-14 text-lg',
    sm: 'h-8 w-8 text-xs',
    md: 'h-11 w-11 text-sm',
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-amber-100 font-bold text-navy ${dimensions[size]}`}
    >
      {name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
    </div>
  );
}
