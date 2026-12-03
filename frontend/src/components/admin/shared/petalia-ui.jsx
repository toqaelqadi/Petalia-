import { orderStatusLabel } from '@/lib/petalia/constants';
import { cn } from '@/lib/utils';

const BUTTON_VARIANTS = {
  primary: '',
  alt: 'pt-btn--alt',
  gold: 'pt-btn--gold',
  danger: 'pt-btn--danger',
  rose: 'pt-btn--rose',
  ghost: 'pt-btn--ghost',
};

const BUTTON_SIZES = {
  md: '',
  sm: 'pt-btn--sm',
  icon: 'pt-btn--icon',
};

export function Button({ variant = 'primary', size = 'md', className, type = 'button', children, ...props }) {
  return (
    <button type={type} className={cn('pt-btn', BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className)} {...props}>
      {children}
    </button>
  );
}

export function Panel({ as: Tag = 'section', className, children }) {
  return <Tag className={cn('pt-panel p-5 md:p-6', className)}>{children}</Tag>;
}

export function Badge({ tone = 'neutral', children }) {
  return <span className={cn('pt-badge', `pt-badge--${tone}`)}>{children}</span>;
}

const ORDER_STATUS_TONES = {
  pending: 'gold',
  confirmed: 'lilac',
  shipped: 'rose',
  delivered: 'leaf',
  cancelled: 'danger',
};

const CLIENT_STATUS_TONES = {
  Active: 'leaf',
  Blocked: 'danger',
};

const STOCK_STATUS_TONES = {
  'In Stock': 'leaf',
  'Low Stock': 'gold',
  'Out of Stock': 'danger',
};

export function OrderStatusBadge({ status }) {
  return <Badge tone={ORDER_STATUS_TONES[status]}>{orderStatusLabel(status)}</Badge>;
}

export function ClientStatusBadge({ status }) {
  return <Badge tone={CLIENT_STATUS_TONES[status]}>{status}</Badge>;
}

export function StockStatusBadge({ status }) {
  return <Badge tone={STOCK_STATUS_TONES[status]}>{status}</Badge>;
}

export function FormField({ label, error, className, children }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label className="pt-label">
        <span>{label}</span>
        {children}
      </label>
      {error && (
        <p className="pt-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Switch({ checked, onChange, label }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className="pt-switch" onClick={onChange} />;
}

export function EmptyState({ children }) {
  return <p className="pt-muted px-4 py-10 text-center">{children}</p>;
}

export function TableWrapper({ label, children }) {
  return (
    <div className="pt-table-wrap" role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}

export function FilterBar({ children }) {
  return <div className="mb-5 grid gap-3 md:grid-cols-[minmax(220px,1.4fr)_repeat(auto-fit,minmax(160px,1fr))]">{children}</div>;
}
