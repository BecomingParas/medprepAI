import type { LucideIcon } from 'lucide-react';

export function MetricCard({
  icon: Icon,
  label,
  value,
  description,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  description: string;
  detail?: string;
}) {
  return (
    <article
      className="rounded-xl border bg-card p-5 shadow-card"
      aria-label={`${label}: ${value}. ${description}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-accent/10 text-accent">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        {detail && (
          <span className="text-right text-[11px] leading-4 text-muted-foreground">
            {detail}
          </span>
        )}
      </div>
      <p className="mt-5 font-display text-3xl font-bold tracking-tight">
        {value}
      </p>
      <h2 className="mt-1 text-sm font-semibold">{label}</h2>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </article>
  );
}
