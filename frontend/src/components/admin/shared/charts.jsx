import { formatCompactNumber } from '@/lib/petalia/format';
import { cn } from '@/lib/utils';
import { Panel } from './petalia-ui';

export function StatCard({ label, value, hint, icon: Icon, tone = 'rose' }) {
  return (
    <Panel as="article" className="pt-stat">
      <div className="pt-stat__head">
        <p className="pt-eyebrow">{label}</p>
        {Icon && (
          <span className={cn('pt-stat__icon', `pt-stat__icon--${tone}`)}>
            <Icon aria-hidden="true" className="size-5" />
          </span>
        )}
      </div>
      <p className="pt-stat-value">{value}</p>
      {hint && <p className="pt-muted text-sm">{hint}</p>}
    </Panel>
  );
}

export function ChartPanel({ title, description, children }) {
  return (
    <Panel className="flex h-full min-w-0 flex-col gap-5">
      <div>
        <h2 className="pt-display text-2xl">{title}</h2>
        {description && <p className="pt-muted mt-1 text-sm">{description}</p>}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </Panel>
  );
}

export function BarChart({ data, ariaLabel, formatValue = formatCompactNumber }) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const summary = data.map((item) => `${item.label} ${formatValue(item.value)}`).join(', ');

  return (
    <div className="pt-chart" role="img" aria-label={`${ariaLabel}: ${summary}`}>
      {data.map((item) => {
        const isPeak = item.value > 0 && item.value === maxValue;
        const height = item.value > 0 ? Math.max((item.value / maxValue) * 100, 4) : 0;
        return (
          <div key={item.label} className="pt-chart__col">
            <span className="pt-chart__value">{formatValue(item.value)}</span>
            <div className="pt-chart__track">
              <div className={cn('pt-chart__bar', isPeak && 'is-peak')} style={{ height: `${height}%` }} />
            </div>
            <span className="pt-chart__label">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function HorizontalBars({ items, formatValue = formatCompactNumber, emptyLabel = 'No data yet.' }) {
  if (items.length === 0) return <p className="pt-muted">{emptyLabel}</p>;
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <ol className="grid gap-4">
      {items.map((item, index) => (
        <li key={item.label} className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="flex min-w-0 items-baseline gap-2 font-bold">
              <span className="pt-muted w-5 shrink-0 text-sm">{index + 1}.</span>
              <span className="truncate">{item.label}</span>
            </span>
            <span className="pt-muted shrink-0 text-sm">{formatValue(item.value)}</span>
          </div>
          <div className="pt-hbar" aria-hidden="true">
            <div className={cn('pt-hbar__fill', index === 0 && 'is-top')} style={{ width: `${(item.value / maxValue) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
