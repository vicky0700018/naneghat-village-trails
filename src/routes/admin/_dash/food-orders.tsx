import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, Modal, Select, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { Row } from "@/components/site/booking";
import { FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { fmtDate, inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { payStatusOnCancel } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { patch, useDb } from "@/lib/store";
import type { FoodOrder, OrderStatus, PayStatus } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/food-orders")({
  head: () => noindex("Food Order Management"),
  component: AdminFoodOrders,
});

function AdminFoodOrders() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [view, setView] = useState<FoodOrder | null>(null);

  const list = db.foodOrders
    .filter((o) => statusFilter === "all" || o.status === statusFilter)
    .filter((o) => modeFilter === "all" || o.mode === modeFilter)
    .filter((o) => {
      const v = db.vendors.find((x) => x.id === o.vendorId);
      const text = `${o.id} ${o.customer.name} ${o.customer.mobile} ${v?.name.en ?? ""} ${v?.name.mr ?? ""}`;
      return text.toLowerCase().includes(q.trim().toLowerCase());
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const setStatus = async (o: FoodOrder, status: OrderStatus) => {
    if (status === "cancelled" || status === "rejected") {
      const ok = await confirmAsk({
        title: status === "cancelled" ? t("Cancel order?") : t("Reject order?"),
        message: `${o.id} — ${o.customer.name}`,
        confirmLabel: status === "cancelled" ? t("Cancel order") : t("Reject"),
        danger: true,
      });
      if (!ok) return;
      patch("foodOrders", o.id, { status, payStatus: payStatusOnCancel(o.payStatus) });
    } else {
      patch("foodOrders", o.id, { status });
    }
    toast.success(t("Order updated"));
  };

  return (
    <div>
      <PageHead
        title={t("Food Order Management")}
        subtitle={t("Track customer food orders, kitchen status, pickup/delivery mode and simulated payments.")}
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search order ID, customer or vendor…")}>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All statuses")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="accepted">{t("Accepted")}</option>
          <option value="preparing">{t("Preparing")}</option>
          <option value="ready">{t("Ready")}</option>
          <option value="delivered">{t("Delivered")}</option>
          <option value="cancelled">{t("Cancelled")}</option>
          <option value="rejected">{t("Rejected")}</option>
        </Select>
        <Select value={modeFilter} onChange={(e) => setModeFilter(e.target.value)} className="w-auto">
          <option value="all">{t("Pickup & Delivery")}</option>
          <option value="pickup">{t("Pickup")}</option>
          <option value="delivery">{t("Delivery")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No food orders found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Order ID")}</th>
            <th className={thCls}>{t("Customer")}</th>
            <th className={thCls}>{t("Vendor & Items")}</th>
            <th className={thCls}>{t("Mode")}</th>
            <th className={thCls}>{t("Amount")}</th>
            <th className={thCls}>{t("Payment")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => {
            const vendor = db.vendors.find((v) => v.id === o.vendorId);
            return (
              <tr key={o.id} className="hover:bg-secondary/30">
                <td className={tdCls}>
                  <p className="font-semibold text-deep">{o.id}</p>
                  <p className="text-xs text-muted-foreground">{fmtDate(o.createdAt, lang)}</p>
                </td>
                <td className={tdCls}>
                  <p className="font-medium text-deep">{o.customer.name}</p>
                  <p className="text-xs text-muted-foreground">{o.customer.mobile}</p>
                </td>
                <td className={tdCls}>
                  <p className="font-medium">{tx(vendor?.name)}</p>
                  <p className="max-w-xs truncate text-xs text-muted-foreground">
                    {o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
                  </p>
                </td>
                <td className={tdCls}><StatusBadge status={o.mode} /></td>
                <td className={tdCls + " font-semibold text-primary"}>{inr(o.amount)}</td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1">
                    <StatusBadge status={o.payMethod} />
                    <StatusBadge status={o.payStatus} />
                  </div>
                </td>
                <td className={tdCls}><StatusBadge status={o.status} /></td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1.5">
                    <Btn size="sm" variant="soft" onClick={() => setView(o)}>
                      <Icon name="eye" size={14} /> {t("Details")}
                    </Btn>
                    {o.status === "pending" && (
                      <>
                        <Btn size="sm" variant="primary" onClick={() => setStatus(o, "accepted")}>{t("Accept")}</Btn>
                        <Btn size="sm" variant="danger" onClick={() => setStatus(o, "rejected")}>{t("Reject")}</Btn>
                      </>
                    )}
                    {o.status === "accepted" && (
                      <Btn size="sm" variant="gold" onClick={() => setStatus(o, "preparing")}>{t("Preparing")}</Btn>
                    )}
                    {o.status === "preparing" && (
                      <Btn size="sm" variant="primary" onClick={() => setStatus(o, "ready")}>{t("Ready")}</Btn>
                    )}
                    {o.status === "ready" && (
                      <Btn size="sm" variant="primary" onClick={() => setStatus(o, "delivered")}>{t("Delivered")}</Btn>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>

      <Modal open={!!view} onClose={() => setView(null)} title={view ? `${t("Order")} ${view.id}` : ""}>
        {view && (
          <div className="space-y-4">
            <dl className="divide-y">
              <Row label={t("Customer")}>{view.customer.name}</Row>
              <Row label={t("Mobile number")}>{view.customer.mobile}</Row>
              <Row label={t("Email")}>{view.customer.email}</Row>
              <Row label={t("Vendor")}>{tx(db.vendors.find((v) => v.id === view.vendorId)?.name)}</Row>
              <Row label={t("Order type")}><StatusBadge status={view.mode} /></Row>
              {view.address && <Row label={t("Delivery address")}>{view.address}</Row>}
              <Row label={t("Total amount")}>{inr(view.amount)}</Row>
              <Row label={t("Payment method")}><StatusBadge status={view.payMethod} /></Row>
              <Row label={t("Payment status")}><StatusBadge status={view.payStatus} /></Row>
              {view.txnId && <Row label={t("Transaction ID (demo)")}>{view.txnId}</Row>}
              {view.note && <Row label={t("Note")}>{view.note}</Row>}
            </dl>
            <div className="rounded-2xl bg-secondary/60 p-3">
              <p className="mb-2 text-xs font-semibold text-earth uppercase">{t("Ordered items")}</p>
              <ul className="space-y-1 text-sm">
                {view.items.map((item) => (
                  <li key={item.foodId} className="flex justify-between">
                    <span>{item.name} × {item.qty}</span>
                    <span className="font-semibold">{inr(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
              <Field label={t("Update order status")}>
                <Select
                  value={view.status}
                  onChange={(e) => {
                    const next = e.target.value as OrderStatus;
                    const nextPay = next === "cancelled" || next === "rejected" ? payStatusOnCancel(view.payStatus) : view.payStatus;
                    patch("foodOrders", view.id, { status: next, payStatus: nextPay });
                    setView({ ...view, status: next, payStatus: nextPay });
                    toast.success(t("Order updated"));
                  }}
                >
                  <option value="pending">{t("Pending")}</option>
                  <option value="accepted">{t("Accepted")}</option>
                  <option value="preparing">{t("Preparing")}</option>
                  <option value="ready">{t("Ready")}</option>
                  <option value="delivered">{t("Delivered")}</option>
                  <option value="cancelled">{t("Cancelled")}</option>
                  <option value="rejected">{t("Rejected")}</option>
                </Select>
              </Field>
              <Field label={t("Update payment status")}>
                <Select
                  value={view.payStatus}
                  onChange={(e) => {
                    const nextPay = e.target.value as PayStatus;
                    patch("foodOrders", view.id, { payStatus: nextPay });
                    setView({ ...view, payStatus: nextPay });
                    toast.success(t("Payment status updated"));
                  }}
                >
                  <option value="pending">{t("Pending")}</option>
                  <option value="paid">{t("Paid")}</option>
                  <option value="refund-pending">{t("Refund pending")}</option>
                  <option value="refunded">{t("Refunded")}</option>
                </Select>
              </Field>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
