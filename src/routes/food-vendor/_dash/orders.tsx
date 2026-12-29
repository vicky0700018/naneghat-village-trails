import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Icon, Modal, Select, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { Row } from "@/components/site/booking";
import { FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { fmtDate, inr, txn } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { payStatusOnCancel } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { patch, useDb, useSession } from "@/lib/store";
import type { FoodOrder, OrderStatus } from "@/lib/types";

export const Route = createFileRoute("/food-vendor/_dash/orders")({
  head: () => noindex("Vendor Orders"),
  component: FoodVendorOrders,
});

function FoodVendorOrders() {
  const { t, lang } = useT();
  const db = useDb();
  const session = useSession();
  const vid = session?.entityId || "v1";
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [view, setView] = useState<FoodOrder | null>(null);

  const list = db.foodOrders
    .filter((o) => o.vendorId === vid)
    .filter((o) => statusFilter === "all" || o.status === statusFilter)
    .filter((o) => `${o.id} ${o.customer.name} ${o.customer.mobile}`.toLowerCase().includes(q.trim().toLowerCase()))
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
        title={t("Order Management")}
        subtitle={t("Accept incoming orders, update preparation status and mark cash pickups paid.")}
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search order ID or customer…")}>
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
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No orders found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Order ID")}</th>
            <th className={thCls}>{t("Customer")}</th>
            <th className={thCls}>{t("Items")}</th>
            <th className={thCls}>{t("Mode")}</th>
            <th className={thCls}>{t("Amount")}</th>
            <th className={thCls}>{t("Payment")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => (
            <tr key={o.id} className="hover:bg-secondary/30">
              <td className={tdCls}>
                <p className="font-semibold text-deep">{o.id}</p>
                <p className="text-xs text-muted-foreground">{fmtDate(o.createdAt, lang)}</p>
              </td>
              <td className={tdCls}>
                <p className="font-medium text-deep">{o.customer.name}</p>
                <p className="text-xs text-muted-foreground">{o.customer.mobile}</p>
              </td>
              <td className={tdCls + " max-w-xs truncate text-xs text-muted-foreground"}>
                {o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
              </td>
              <td className={tdCls}><StatusBadge status={o.mode} /></td>
              <td className={tdCls + " font-semibold text-primary"}>{inr(o.amount)}</td>
              <td className={tdCls}><StatusBadge status={o.payStatus} /></td>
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
                  {o.status === "accepted" && <Btn size="sm" variant="gold" onClick={() => setStatus(o, "preparing")}>{t("Preparing")}</Btn>}
                  {o.status === "preparing" && <Btn size="sm" variant="primary" onClick={() => setStatus(o, "ready")}>{t("Ready")}</Btn>}
                  {o.status === "ready" && <Btn size="sm" variant="primary" onClick={() => setStatus(o, "delivered")}>{t("Delivered")}</Btn>}
                  {o.payStatus === "pending" && o.status !== "cancelled" && o.status !== "rejected" && (
                    <Btn
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        patch("foodOrders", o.id, { payStatus: "paid", txnId: o.txnId || txn() });
                        toast.success(t("Marked as paid"));
                      }}
                    >
                      {t("Mark paid")}
                    </Btn>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      <Modal open={!!view} onClose={() => setView(null)} title={view ? `${t("Order")} ${view.id}` : ""}>
        {view && (
          <div className="space-y-4">
            <dl className="divide-y">
              <Row label={t("Customer")}>{view.customer.name}</Row>
              <Row label={t("Mobile number")}>{view.customer.mobile}</Row>
              <Row label={t("Order type")}><StatusBadge status={view.mode} /></Row>
              {view.address && <Row label={t("Delivery address")}>{view.address}</Row>}
              <Row label={t("Total amount")}>{inr(view.amount)}</Row>
              <Row label={t("Payment method")}><StatusBadge status={view.payMethod} /></Row>
              <Row label={t("Payment status")}><StatusBadge status={view.payStatus} /></Row>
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
          </div>
        )}
      </Modal>
    </div>
  );
}
