import React from 'react';

const buttonVariants = {
  primary: 'gm-button-primary',
  outline: 'gm-button-outline',
  dark: 'gm-button-dark',
  ghost: 'gm-button-ghost',
  danger: 'gm-button-danger',
  success: 'gm-button-success',
  link: 'gm-button-link',
};

const buttonSizes = {
  sm: 'gm-button-sm',
  md: '',
  lg: 'gm-button-lg',
};

const pillTones = {
  blue: 'bg-blue-100 text-blue-800',
  green: 'bg-green-100 text-green-800',
  amber: 'bg-amber-100 text-amber-800',
  gray: 'bg-slate-100 text-slate-600',
  red: 'bg-red-100 text-red-700',
};

const statusTones = {
  active: 'green',
  approved: 'green',
  completed: 'green',
  submitted: 'green',
  joined: 'green',
  'recruiting members': 'green',
  pending: 'amber',
  'request sent': 'amber',
  'invite pending': 'amber',
  full: 'gray',
  inactive: 'gray',
  'not recruiting': 'gray',
  private: 'gray',
  rejected: 'red',
  declined: 'red',
};

export function Button({
  children,
  onClick,
  kind = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`gm-button ${buttonVariants[kind] || buttonVariants.primary} ${buttonSizes[size] || ''} ${className}`}
    >
      {children}
    </button>
  );
}

export function IconButton({ label, children, ...props }) {
  return (
    <Button
      {...props}
      kind="ghost"
      size="sm"
      aria-label={label}
      className={`w-8 px-0 ${props.className || ''}`}
    >
      {children}
    </Button>
  );
}

export function NavItem({ children, Icon, active = false, badge, onClick, className = '' }) {
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      className={`gm-nav-item ${active ? 'gm-nav-item-active' : 'gm-nav-item-idle'} ${className}`}
    >
      {Icon && <Icon size={16} aria-hidden="true" />}
      <span>{children}</span>
      {badge !== undefined && <span className="ml-auto">{badge}</span>}
    </button>
  );
}

export function HeaderLink({ children, active = false, onClick, className = '' }) {
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      className={`gm-header-link ${active ? 'text-gold' : 'text-white'} ${className}`}
    >
      {children}
    </button>
  );
}

export function TabButton({ children, active = false, onClick, className = '' }) {
  return (
    <button
      type="button"
      aria-selected={active}
      role="tab"
      onClick={onClick}
      className={`gm-tab-button ${active ? 'gm-tab-button-active' : 'gm-tab-button-idle'} ${className}`}
    >
      {children}
    </button>
  );
}

export function Pill({ children, tone = 'blue', className = '' }) {
  return (
    <span className={`gm-pill ${pillTones[tone] || pillTones.blue} ${className}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status, className = '' }) {
  const tone = statusTones[String(status).toLowerCase()] || 'blue';
  return <Pill tone={tone} className={className}>{status}</Pill>;
}

export function Card({ children, className = '', ...props }) {
  return <div {...props} className={`gm-card ${className}`}>{children}</div>;
}

export function CardButton({ children, className = '', ...props }) {
  return (
    <button {...props} type="button" className={`gm-card-button ${className}`}>
      {children}
    </button>
  );
}

export function Field({ label, children, className = '' }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      <span className="gm-label">{label}</span>
      {children}
    </label>
  );
}

export function Input({ className = '', ...props }) {
  return <input {...props} className={`gm-control ${className}`} />;
}

export function Select({ children, className = '', ...props }) {
  return (
    <select {...props} className={`gm-control ${className}`}>
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return <textarea {...props} className={`gm-textarea ${className}`} />;
}

export function Checkbox({ className = '', ...props }) {
  return <input {...props} type="checkbox" className={`gm-choice rounded ${className}`} />;
}

export function Radio({ className = '', ...props }) {
  return <input {...props} type="radio" className={`gm-choice rounded-full ${className}`} />;
}

export function MetricCard({ label, value, detail, detailClassName = '' }) {
  return (
    <Card className="p-5">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-extrabold text-navy">{value}</div>
      {detail && (
        <div className={`mt-1 text-[10px] font-semibold text-slate-500 ${detailClassName}`}>
          {detail}
        </div>
      )}
    </Card>
  );
}

export function Avatar({ name, size = 'md' }) {
  const dimensions = {
    lg: 'h-14 w-14 text-lg',
    sm: 'h-8 w-8 text-xs',
    md: 'h-11 w-11 text-sm',
  };

  const initials = String(name || 'Student')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('');

  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-amber-100 font-bold text-navy ${dimensions[size]}`}>
      {initials}
    </div>
  );
}
