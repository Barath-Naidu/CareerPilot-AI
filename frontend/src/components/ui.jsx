import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';

export function Card({ children, variant = 'default', className = '' }) {
  const variants = {
    default:
      'bg-[var(--cp-surface)] border border-[var(--cp-border)] shadow-[0_1px_2px_rgba(21,61,50,0.04)]',
    cream:
      'bg-[var(--cp-surface-muted)] border border-[var(--cp-border)]',
    forest:
      'bg-[#153D32] text-[#F7F4EA] border border-[#1E5244] shadow-[0_8px_24px_rgba(21,61,50,0.14)]',
  };
  return (
    <div className={`rounded-xl transition-colors ${variants[variant] || variants.default} ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({ title, value, subtitle, icon: Icon, accent = 'emerald', className = '' }) {
  const accents = {
    emerald: 'bg-[#16866A]/12 text-[#16866A] dark:text-[#69C9A5]',
    mint: 'bg-[#69C9A5]/18 text-[#153D32] dark:text-[#69C9A5]',
    coral: 'bg-[#E98B70]/16 text-[#B9563B] dark:text-[#E98B70]',
    sand: 'bg-[#D8B875]/22 text-[#8C6D2E] dark:text-[#D8B875]',
    forest: 'bg-[#153D32]/12 text-[#153D32] dark:text-[#69C9A5]',
  };

  return (
    <Card
      className={`p-5 hover:border-[var(--cp-border-strong)] transition-all duration-200 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--cp-text-subtle)]">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--cp-text)] tabular-nums font-heading">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-[var(--cp-text-muted)] truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`rounded-lg p-2.5 shrink-0 ${accents[accent] || accents.emerald}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Card>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-[#16866A] hover:bg-[#153D32] text-[#F7F4EA] shadow-[0_1px_2px_rgba(21,61,50,0.18)] active:translate-y-[0.5px] disabled:opacity-50',
    secondary:
      'bg-[var(--cp-surface-muted)] hover:bg-[#E4DFCE] dark:hover:bg-[#243832] text-[var(--cp-text)] border border-[var(--cp-border)]',
    forest:
      'bg-[#153D32] hover:bg-[#1E5244] text-[#F7F4EA] shadow-xs disabled:opacity-50',
    coral:
      'bg-[#E98B70] hover:bg-[#D9785D] text-[#153D32] font-semibold disabled:opacity-50',
    danger:
      'bg-[#C9523D] hover:bg-[#B24330] text-[#F7F4EA] disabled:opacity-50',
    ghost:
      'hover:bg-[var(--cp-surface-muted)] text-[var(--cp-text-muted)] hover:text-[var(--cp-text)]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 cursor-pointer disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Badge({ children, color = 'cream', className = '' }) {
  const colors = {
    cream: 'bg-[var(--cp-surface-muted)] text-[var(--cp-text-muted)] border border-[var(--cp-border)]',
    emerald: 'bg-[#16866A]/14 text-[#153D32] dark:text-[#69C9A5]',
    mint: 'bg-[#69C9A5]/20 text-[#153D32] dark:text-[#69C9A5]',
    coral: 'bg-[#E98B70]/18 text-[#9E4229] dark:text-[#E98B70]',
    sand: 'bg-[#D8B875]/25 text-[#755A21] dark:text-[#D8B875]',
    forest: 'bg-[#153D32] text-[#F7F4EA]',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${colors[color] || colors.cream} ${className}`}
    >
      {children}
    </span>
  );
}

export function Input({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-[var(--cp-text)]">
          {label}
        </label>
      )}
      <input
        className={`w-full rounded-lg border border-[var(--cp-border-strong)] bg-[var(--cp-surface)] px-3 py-2 text-sm text-[var(--cp-text)] placeholder:text-[var(--cp-text-subtle)] focus:border-[#16866A] focus:outline-none focus:ring-2 focus:ring-[#16866A]/20 transition ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#C9523D]">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-[var(--cp-text)]">
          {label}
        </label>
      )}
      <textarea
        className={`w-full rounded-lg border border-[var(--cp-border-strong)] bg-[var(--cp-surface)] px-3 py-2 text-sm text-[var(--cp-text)] placeholder:text-[var(--cp-text-subtle)] focus:border-[#16866A] focus:outline-none focus:ring-2 focus:ring-[#16866A]/20 transition ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#C9523D]">{error}</p>}
    </div>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-[var(--cp-text)]">
          {label}
        </label>
      )}
      <select
        className={`w-full rounded-lg border border-[var(--cp-border-strong)] bg-[var(--cp-surface)] px-3 py-2 text-sm text-[var(--cp-text)] focus:border-[#16866A] focus:outline-none focus:ring-2 focus:ring-[#16866A]/20 transition ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function ProgressBar({ value = 0, label, showPercent = true, accent = 'mint' }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  const barColors = {
    mint: 'bg-[#69C9A5]',
    emerald: 'bg-[#16866A]',
    coral: 'bg-[#E98B70]',
    sand: 'bg-[#D8B875]',
  };
  return (
    <div className="space-y-1.5">
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-xs">
          {label && <span className="font-medium text-[var(--cp-text-muted)]">{label}</span>}
          {showPercent && (
            <span className="font-semibold text-[var(--cp-text)] tabular-nums">{safe}%</span>
          )}
        </div>
      )}
      <div className="h-2 w-full rounded-full bg-[var(--cp-surface-muted)] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColors[accent] || barColors.mint}`}
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[var(--cp-surface-muted)] ${className}`}
    />
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Card variant="cream" className="flex flex-col items-center justify-center p-10 text-center">
      {Icon && (
        <div className="mb-3 rounded-xl bg-[#16866A]/12 p-3 text-[#16866A] dark:text-[#69C9A5]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[var(--cp-text)] font-heading">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-xs text-[var(--cp-text-muted)] leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}

export function Alert({ type = 'error', message, onDismiss }) {
  if (!message) return null;
  const isSuccess = type === 'success';
  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
        isSuccess
          ? 'border-[#16866A]/35 bg-[#69C9A5]/15 text-[#153D32] dark:text-[#69C9A5]'
          : 'border-[#E98B70]/45 bg-[#E98B70]/15 text-[#9E4229] dark:text-[#E98B70]'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="opacity-70 hover:opacity-100 cursor-pointer">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function ScoreRing({ score = 0, label = 'Score', size = 86 }) {
  const safe = Math.max(0, Math.min(100, Number(score) || 0));
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safe / 100) * circumference;
  const color =
    safe >= 75 ? '#16866A' : safe >= 50 ? '#D8B875' : '#E98B70';

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="-rotate-90" width={size} height={size}>
          <circle
            stroke="var(--cp-surface-muted)"
            strokeWidth={stroke}
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          <circle
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-base font-bold text-[var(--cp-text)] tabular-nums font-heading">
            {safe}
          </span>
        </div>
      </div>
      {label && <span className="text-[11px] font-medium text-[var(--cp-text-muted)]">{label}</span>}
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--cp-text)] font-heading">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-[var(--cp-text-muted)]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
