import type { ReactNode } from "react";
import { Icon, StatusBadge } from "@/components/kit";
import { useT } from "@/lib/i18n";
import type { Payment } from "@/lib/types";

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}

export function Confirmation({ title, text, id, pay, children, actions }: { title: string; text: string; id: string; pay: Payment; children: ReactNode; actions: ReactNode }) {
  const { t } = useT();
  return (
    <div className="mx-auto max-w-2xl">
      <div className="animate-pop overflow-hidden rounded-3xl border bg-card shadow-lift">
        <div className="topo bg-deep px-6 py-8 text-center text-cream">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-night">
            <Icon name="check" size={30} />
          </span>
          <h1 className="mt-4 text-2xl font-semibold md:text-3xl">{title}</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-cream/80">{text}</p>
          <p className="mt-4 inline-block rounded-full bg-cream/12 px-4 py-1.5 text-sm">
            {t("Reference")}: <strong className="tracking-wide text-gold">{id}</strong>
          </p>
        </div>
        <dl className="divide-y px-6 py-3">
          {children}
          <Row label={t("Payment method")}>
            <StatusBadge status={pay.payMethod} />
          </Row>
          <Row label={t("Payment status")}>
            <StatusBadge status={pay.payStatus} />
          </Row>
          {pay.txnId && <Row label={t("Transaction ID (demo)")}>{pay.txnId}</Row>}
        </dl>
        <p className="mx-6 mb-4 rounded-xl bg-info/10 px-3 py-2 text-xs font-medium text-info">{t("This is a demo confirmation. No real booking, order or payment has been made.")}</p>
        <div className="flex flex-wrap justify-center gap-3 border-t bg-background/60 px-6 py-4">{actions}</div>
      </div>
    </div>
  );
}

export function Panel({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={"rounded-3xl border bg-card p-5 shadow-soft md:p-7 " + (className ?? "")}>
      {title && <h2 className="mb-5 text-xl font-semibold text-deep">{title}</h2>}
      {children}
    </div>
  );
}
