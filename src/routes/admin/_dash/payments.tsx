import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, DemoNote, Select, StatusBadge, toast } from "@/components/kit";
import { FilterBar, PageHead, StatCard, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { fmtDate, inr, txn } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, useDb } from "@/lib/store";
import type { PayMethod, PayStatus } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/payments")({
  head: () => noindex("Payment Management"),
  component: AdminPayments,
});

type TxnRow = {
  id: string;
  coll: "hotelBookings" | "foodOrders" | "tourBookings";
  type: "hotel" | "food" | "tour";
  customer: string;
  amount: number;
  payMethod: PayMethod;
  payStatus: PayStatus;
  txnId: string;
  createdAt: string;
};

function AdminPayments() {
  const { t, lang } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const all: TxnRow[] = [
    ...db.hotelBookings.map((b) => ({
      id: b.id,
      coll: "hotelBookings" as const,
      type: "hotel" as const,
      customer: b.customer.name,
      amount: b.amount,
      payMethod: b.payMethod,
      payStatus: b.payStatus,
      txnId: b.txnId,
      createdAt: b.createdAt,
    })),
    ...db.foodOrders.map((o) => ({
      id: o.id,
      coll: "foodOrders" as const,
      type: "food" as const,
      customer: o.customer.name,
      amount: o.amount,
      payMethod: o.payMethod,
      payStatus: o.payStatus,
      txnId: o.txnId,
      createdAt: o.createdAt,
    })),
    ...db.tourBookings.map((b) => ({
      id: b.id,
      coll: "tourBookings" as const,
      type: "tour" as const,
      customer: b.customer.name,
      amount: b.amount,
      payMethod: b.payMethod,
      payStatus: b.payStatus,
      txnId: b.txnId,
      createdAt: b.createdAt,
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const paidTotal = all.filter((x) => x.payStatus === "paid").reduce((n, x) => n + x.amount, 0);
  const pendingTotal = all.filter((x) => x.payStatus === "pending").reduce((n, x) => n + x.amount, 0);
  const refundPendingTotal = all.filter((x) => x.payStatus === "refund-pending").reduce((n, x) => n + x.amount, 0);
  const refundedTotal = all.filter((x) => x.payStatus === "refunded").reduce((n, x) => n + x.amount, 0);

  const list = all
    .filter((x) => typeFilter === "all" || x.type === typeFilter)
    .filter((x) => statusFilter === "all" || x.payStatus === statusFilter)
    .filter((x) => methodFilter === "all" || x.payMethod === methodFilter)
    .filter((x) => `${x.id} ${x.txnId} ${x.customer}`.toLowerCase().includes(q.trim().toLowerCase()));

  const updatePay = (row: TxnRow, payStatus: PayStatus) => {
    patch(row.coll, row.id, {
      payStatus,
      ...(payStatus === "paid" && !row.txnId ? { txnId: txn() } : {}),
    });
    toast.success(t("Payment status updated"));
  };

  return (
    <div className="space-y-6">
      <PageHead
        title={t("Payment Management")}
        subtitle={t("Review simulated transactions across hotel bookings, food orders and tour bookings.")}
      />

      <DemoNote>{t("All payments and refunds shown here are simulated for demonstration purposes. No real payment gateway is connected.")}</DemoNote>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="card" label={t("Completed Payments")} value={inr(paidTotal)} tone="success" />
        <StatCard icon="clock" label={t("Pending Payments")} value={inr(pendingTotal)} tone="warning" />
        <StatCard icon="info" label={t("Refunds Pending")} value={inr(refundPendingTotal)} tone="info" />
        <StatCard icon="check" label={t("Refunded (Demo)")} value={inr(refundedTotal)} tone="primary" />
      </div>

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search reference, transaction ID or customer…")}>
        <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All types")}</option>
          <option value="hotel">{t("Hotel")}</option>
          <option value="food">{t("Food")}</option>
          <option value="tour">{t("Tour")}</option>
        </Select>
        <Select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All methods")}</option>
          <option value="cash">{t("Cash")}</option>
          <option value="upi">{t("UPI")}</option>
          <option value="online">{t("Online")}</option>
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All statuses")}</option>
          <option value="paid">{t("Paid")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="refund-pending">{t("Refund pending")}</option>
          <option value="refunded">{t("Refunded")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No transactions found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Ref")}</th>
            <th className={thCls}>{t("Type")}</th>
            <th className={thCls}>{t("Customer")}</th>
            <th className={thCls}>{t("Method")}</th>
            <th className={thCls}>{t("Transaction ID (demo)")}</th>
            <th className={thCls}>{t("Date")}</th>
            <th className={thCls}>{t("Amount")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((row) => (
            <tr key={row.id} className="hover:bg-secondary/30">
              <td className={tdCls + " font-semibold text-deep"}>{row.id}</td>
              <td className={tdCls}>{t(row.type === "hotel" ? "Hotel" : row.type === "food" ? "Food" : "Tour")}</td>
              <td className={tdCls}>{row.customer}</td>
              <td className={tdCls}><StatusBadge status={row.payMethod} /></td>
              <td className={tdCls + " font-mono text-xs"}>{row.txnId || "—"}</td>
              <td className={tdCls + " text-xs"}>{fmtDate(row.createdAt, lang)}</td>
              <td className={tdCls + " font-semibold text-primary"}>{inr(row.amount)}</td>
              <td className={tdCls}><StatusBadge status={row.payStatus} /></td>
              <td className={tdCls}>
                <div className="flex flex-wrap gap-1.5">
                  {row.payStatus === "pending" && (
                    <Btn size="sm" variant="primary" onClick={() => updatePay(row, "paid")}>
                      {t("Mark paid")}
                    </Btn>
                  )}
                  {row.payStatus === "refund-pending" && (
                    <Btn size="sm" variant="gold" onClick={() => updatePay(row, "refunded")}>
                      {t("Mark refunded")}
                    </Btn>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </div>
  );
}
