import { cn } from '../lib/cn.js';

export function Button({ variant = 'primary', size = 'md', className, ...props }) {
  const variants = {
    primary: 'bg-charcoal text-white hover:bg-ink disabled:bg-moonlit',
    secondary: 'bg-white text-charcoal border border-cloudveil hover:border-moonlit disabled:text-moonlit',
    tertiary: 'bg-transparent text-charcoal hover:bg-cloudveil/50',
    danger: 'bg-danger text-white hover:bg-[#8f1d17] disabled:bg-moonlit',
  };
  const sizes = {
    sm: 'h-9 px-3 text-[13px] gap-1.5',
    md: 'h-10 px-4 text-sm gap-2',
    lg: 'h-12 px-6 text-[15px] gap-2',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-[10px] font-bold transition-colors disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function Badge({ tone = 'neutral', children, className }) {
  const tones = {
    neutral: 'bg-cloudveil text-ironclad',
    dark: 'bg-charcoal text-white',
    success: 'bg-success-bg text-success',
    warning: 'bg-warning-bg text-warning',
    danger: 'bg-danger-bg text-danger',
    info: 'bg-info-bg text-info',
    outline: 'bg-white text-ironclad border border-cloudveil',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', tones[tone], className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    'Planifié': 'neutral',
    'En cours': 'dark',
    'Terminé': 'success',
    'Annulé': 'danger',
  };
  return <Badge tone={map[status] ?? 'neutral'}>{status}</Badge>;
}

export function Card({ className, ...props }) {
  return (
    <div
      className={cn('rounded-xl border border-cloudveil/70 bg-white shadow-[0_4px_16px_rgba(43,43,43,0.06)]', className)}
      {...props}
    />
  );
}

export function Field({ label, hint, error, required, children, className }) {
  return (
    <label className={cn('block', className)}>
      {label && (
        <span className="mb-1.5 block text-[13px] font-bold text-charcoal">
          {label}
          {required && <span className="text-danger"> *</span>}
        </span>
      )}
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-semibold text-danger">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-urbanfog">{hint}</span>
      ) : null}
    </label>
  );
}

const inputBase =
  'w-full rounded-[10px] border bg-white px-3.5 text-sm text-charcoal placeholder:text-moonlit focus:outline-none focus:ring-2 focus:ring-charcoal/20 disabled:bg-fog disabled:text-urbanfog';

export function Input({ invalid, className, ...props }) {
  return (
    <input
      className={cn(inputBase, 'h-11', invalid ? 'border-danger' : 'border-cloudveil', className)}
      {...props}
    />
  );
}

export function Select({ invalid, className, children, ...props }) {
  return (
    <select
      className={cn(inputBase, 'h-11 appearance-none pr-9', invalid ? 'border-danger' : 'border-cloudveil', className)}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23848484' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 0.75rem center',
      }}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ invalid, className, ...props }) {
  return (
    <textarea
      className={cn(inputBase, 'min-h-24 py-2.5', invalid ? 'border-danger' : 'border-cloudveil', className)}
      {...props}
    />
  );
}

export function EmptyState({ title, description, action, icon }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-cloudveil bg-white/60 px-6 py-14 text-center">
      <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-fog text-urbanfog">
        {icon}
      </div>
      <p className="text-base font-bold text-charcoal">{title}</p>
      {description && <p className="max-w-sm text-sm text-urbanfog">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Spinner({ className }) {
  return (
    <span
      className={cn('inline-block h-4 w-4 animate-spin rounded-full border-2 border-cloudveil border-t-charcoal', className)}
      role="status"
      aria-label="Chargement"
    />
  );
}

export function Avatar({ name, className }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <span
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-charcoal text-xs font-black text-white',
        className
      )}
    >
      {initials}
    </span>
  );
}
