import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertTriangle, Info, AlertCircle, ShieldCheck, BadgeCheck, Sparkles, Search } from 'lucide-react';
import type { VerificationBadge } from '../../types/domain';
import { BADGE_LABELS } from '../../services/businessRules';
import { useApp } from '../../context/AppContext';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'navy';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-500 active:scale-[0.98]';
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-action-500 hover:bg-action-600 dark:bg-action-400 dark:hover:bg-action-500 text-white shadow-xs',
    navy: 'bg-navy-900 hover:bg-navy-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-navy-900 shadow-xs',
    secondary:
      'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100',
    outline:
      'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100',
    ghost: 'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300',
    danger: 'bg-trust-danger hover:bg-red-700 text-white shadow-xs',
  };
  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
    md: 'min-h-[44px] px-4 py-2.5 text-sm',
    lg: 'min-h-[48px] px-6 py-3 text-sm',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = '',
  padding = 'md',
}: {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}) {
  const pads = { none: '', sm: 'p-4', md: 'p-5', lg: 'p-6' };
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl ${pads[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

export function TrustBadge({ badge }: { badge: VerificationBadge }) {
  const styles: Record<VerificationBadge, { tone: string; icon: React.ReactNode }> = {
    PHONE_VERIFIED: {
      tone: 'text-emerald-700 dark:text-emerald-400',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
    IDENTITY_VERIFIED: {
      tone: 'text-emerald-700 dark:text-emerald-400',
      icon: <BadgeCheck className="w-3.5 h-3.5 shrink-0" />,
    },
    BUSINESS_VERIFIED: {
      tone: 'text-emerald-700 dark:text-emerald-400',
      icon: <ShieldCheck className="w-3.5 h-3.5 shrink-0" />,
    },
    IMPORTER_VERIFIED: {
      tone: 'text-trust-info dark:text-blue-400',
      icon: <ShieldCheck className="w-3.5 h-3.5 shrink-0" />,
    },
    INSPECTED: {
      tone: 'text-trust-info dark:text-blue-400',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
    FEATURED: {
      tone: 'text-coral-600 dark:text-coral-500',
      icon: <Sparkles className="w-3.5 h-3.5 shrink-0" />,
    },
  };
  const cfg = styles[badge];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${cfg.tone}`}>
      {cfg.icon}
      <span>{BADGE_LABELS[badge]}</span>
    </span>
  );
}

export function StatusTag({
  tone,
  label,
}: {
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  label: string;
}) {
  const map = {
    success: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10',
    warning: 'text-amber-700 dark:text-amber-400 bg-amber-500/10',
    danger: 'text-red-700 dark:text-red-400 bg-red-500/10',
    info: 'text-blue-700 dark:text-blue-400 bg-blue-500/10',
    neutral: 'text-slate-600 dark:text-slate-300 bg-slate-500/10',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap ${map[tone]}`}>
      {label}
    </span>
  );
}

export function Input({
  label,
  error,
  hint,
  id,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  hint?: string;
}) {
  const inputId = id ?? (label ? `inp-${label.toLowerCase().replace(/\W+/g, '-')}` : undefined);
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl bg-slate-100 dark:bg-slate-800/90 border ${
          error ? 'border-trust-danger' : 'border-slate-200 dark:border-slate-700'
        } text-navy-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:border-action-500 focus:outline-none transition-colors ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs text-trust-danger font-medium">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

export function Select({
  label,
  error,
  id,
  children,
  className = '',
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
}) {
  const selectId = id ?? (label ? `sel-${label.toLowerCase().replace(/\W+/g, '-')}` : undefined);
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl bg-slate-100 dark:bg-slate-800/90 border ${
          error ? 'border-trust-danger' : 'border-slate-200 dark:border-slate-700'
        } text-navy-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-action-500 focus:outline-none transition-colors ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-trust-danger font-medium">{error}</p>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90dvh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-navy-900 dark:text-white truncate">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center md:justify-end bg-navy-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md max-h-[88dvh] md:h-full md:max-h-none flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-none md:rounded-l-2xl border-t md:border-l border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pb-safe">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Tabs<T extends string>({
  items,
  active,
  onChange,
}: {
  items: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 overflow-x-auto no-scrollbar">
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isActive
                ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white'
            }`}
          >
            {item.label}
            {typeof item.count === 'number' && (
              <span className="ml-1.5 tabular-nums text-[11px] opacity-70">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800 ${className}`} />;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 mb-3">
        <Search className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-navy-900 dark:text-white">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
    </div>
  );
}

export function ProgressRing({
  value,
  max,
  size = 56,
  label,
}: {
  value: number;
  max: number;
  size?: number;
  label?: string;
}) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  const stroke = 5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-action-500 transition-all duration-300"
        />
      </svg>
      <span className="absolute text-xs font-bold tabular-nums text-navy-900 dark:text-white">
        {label ?? `${pct}%`}
      </span>
    </div>
  );
}

export function FigureLabel({ fig, title }: { fig: string; title?: string }) {
  const { state } = useApp();
  if (!state.showFigureLabels) return null;
  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-navy-900/90 dark:bg-slate-800 text-white text-[11px] font-mono tracking-tight shadow-xs"
      title={title ? `Figure ${fig}: ${title}` : `Figure ${fig}`}
    >
      <span className="text-action-500 font-semibold">Fig {fig}</span>
      {title && <span className="hidden sm:inline opacity-80">· {title}</span>}
    </div>
  );
}

export function ToastContainer() {
  const { state, dispatch } = useApp();
  if (state.toasts.length === 0) return null;
  const iconMap = {
    success: <CheckCircle2 className="w-4 h-4 text-trust-success shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-trust-danger shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-trust-warning shrink-0" />,
    info: <Info className="w-4 h-4 text-trust-info shrink-0" />,
  };
  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {state.toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg"
        >
          <div className="mt-0.5">{iconMap[t.tone]}</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-navy-900 dark:text-white">{t.title}</p>
            {t.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: 'DISMISS_TOAST', id: t.id })}
            aria-label="Dismiss notification"
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{description}</p>
      <div className="mt-6 flex items-center justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant={danger ? 'danger' : 'primary'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
