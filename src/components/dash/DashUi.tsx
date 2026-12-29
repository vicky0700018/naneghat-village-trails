import type { ReactNode } from "react";
import { Empty, Field, Icon, Input, Select, Textarea, type IconName } from "@/components/kit";
import { useT } from "@/lib/i18n";
import type { Bi } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageHead({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold text-deep md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

export function StatCard({
  icon,
  label,
  value,
  hint,
  tone = "primary",
}: {
  icon: IconName;
  label: string;
  value: string | number;
  hint?: string;
  tone?: "primary" | "gold" | "success" | "warning" | "info" | "danger";
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    gold: "bg-gold/20 text-earth",
    success: "bg-success/15 text-success",
    warning: "bg-warning/20 text-earth",
    info: "bg-info/15 text-info",
    danger: "bg-destructive/12 text-destructive",
  };
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
          <p className="mt-2 font-display text-2xl font-semibold text-deep md:text-3xl">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", tones[tone])}>
          <Icon name={icon} size={20} />
        </span>
      </div>
    </div>
  );
}

export function CardBox({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border bg-card p-5 shadow-soft", className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-semibold text-deep">{title}</h2>}
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function FilterBar({
  search,
  onSearch,
  placeholder,
  children,
}: {
  search: string;
  onSearch: (v: string) => void;
  placeholder: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-soft md:flex-row md:items-center">
      <label className="relative block min-w-0 flex-1">
        <span className="sr-only">{placeholder}</span>
        <Icon name="search" size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => onSearch(e.target.value)} placeholder={placeholder} className="pl-10" />
      </label>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}

export function TableWrap({
  empty,
  emptyTitle,
  emptyText,
  children,
}: {
  empty: boolean;
  emptyTitle: string;
  emptyText?: string;
  children: ReactNode;
}) {
  if (empty) return <Empty icon="file" title={emptyTitle} {...(emptyText ? { text: emptyText } : {})} />;
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">{children}</table>
      </div>
    </div>
  );
}

export const thCls = "border-b bg-secondary/60 px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase whitespace-nowrap";
export const tdCls = "border-b border-border/70 px-4 py-3.5 align-middle";

export function BiField({
  label,
  value,
  onChange,
  multiline,
  required,
  error,
}: {
  label: string;
  value: Bi;
  onChange: (v: Bi) => void;
  multiline?: boolean;
  required?: boolean;
  error?: string;
}) {
  const { t } = useT();
  const Ctrl = multiline ? Textarea : Input;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={`${label} (English)`} required={required} error={error}>
        <Ctrl value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} />
      </Field>
      <Field label={`${label} (${t("Marathi")})`}>
        <Ctrl value={value.mr} onChange={(e) => onChange({ ...value, mr: e.target.value })} placeholder={value.en || undefined} />
      </Field>
    </div>
  );
}

export function BarChart({
  data,
  formatValue = (v) => String(v),
}: {
  data: { label: string; value: number; color?: string }[];
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-3">
      {data.map((d) => {
        const pct = Math.max(2, Math.round((d.value / max) * 100));
        return (
          <div key={d.label} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-medium text-deep">{d.label}</span>
              <span className="shrink-0 font-semibold text-primary">{formatValue(d.value)}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={cn("h-full rounded-full transition-all duration-500", d.color ?? "bg-primary")}
                style={{ width: `${d.value === 0 ? 0 : pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ColumnChart({
  data,
  formatValue = (v) => String(v),
}: {
  data: { label: string; value: number }[];
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-48 items-end gap-2 pt-6">
      {data.map((d) => {
        const h = Math.round((d.value / max) * 100);
        return (
          <div key={d.label} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[11px] font-semibold text-muted-foreground">{d.value > 0 ? formatValue(d.value) : "0"}</span>
            <div className="flex h-32 w-full items-end rounded-xl bg-secondary/70 p-1">
              <div
                className="w-full rounded-lg bg-linear-to-t from-deep to-primary transition-all duration-500"
                style={{ height: `${d.value === 0 ? 0 : Math.max(6, h)}%` }}
                title={`${d.label}: ${formatValue(d.value)}`}
              />
            </div>
            <span className="max-w-full truncate text-[11px] font-medium text-deep">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function DonutBreakdown({
  segments,
  centerLabel,
  centerValue,
}: {
  segments: { label: string; value: number; color: string }[];
  centerLabel: string;
  centerValue: string;
}) {
  const total = segments.reduce((n, s) => n + s.value, 0);
  const r = 42;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
          <circle cx="55" cy="55" r={r} fill="none" stroke="var(--secondary)" strokeWidth="14" />
          {total > 0 &&
            segments.map((s) => {
              const frac = s.value / total;
              const dash = frac * c;
              const offset = -acc * c;
              acc += frac;
              return (
                <circle
                  key={s.label}
                  cx="55"
                  cy="55"
                  r={r}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="14"
                  strokeDasharray={`${dash} ${c - dash}`}
                  strokeDashoffset={offset}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase">{centerLabel}</span>
          <span className="font-display text-base font-semibold text-deep">{centerValue}</span>
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="text-foreground/90">{s.label}</span>
            </span>
            <span className="font-semibold text-deep">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SortSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  const { t } = useT();
  return (
    <Select aria-label={t("Sort by")} value={value} onChange={(e) => onChange(e.target.value)} className="w-auto">
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}
