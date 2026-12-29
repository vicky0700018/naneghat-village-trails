import { createFileRoute } from "@tanstack/react-router";
import { DemoNote, StatusBadge } from "@/components/kit";
import { CardBox, ColumnChart, PageHead, StatCard, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { fmtDate, inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { isRevenue } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { useDb, useSession } from "@/lib/store";

export const Route = createFileRoute("/food-vendor/_dash/earnings")({
  head: () => noindex("Vendor Earnings & Reports"),
  component: FoodVendorEarnings,
});

function FoodVendorEarnings() {
  const { t, lang } = useT();
  const db = useDb();
  const session = useSession();
  const vid = session?.entityId || "v1";
  const orders = db.foodOrders.filter((o) => o.vendorId === vid).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const paid = orders.filter(isRevenue).reduce((n, o) => n + o.amount, 0);
  const pending = orders.filter((o) => o.payStatus === "pending").reduce((n, o) => n + o.amount, 0);
  const delivered = orders.filter((o) => o.status === "delivered").length;

  const monthCols = (() => {
    const now = new Date();
    const list: { key: string; label: string; value: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      list.push({
        key: d.toISOString().slice(0, 7),
        label: d.toLocaleDateString(lang === "mr" ? "mr-IN" : "en-IN", { month: "short" }),
        value: 0,
      });
    }
    orders.filter(isRevenue).forEach((o) => {
      const hit = list.find((m) => m.key === o.createdAt.slice(0, 7));
      if (hit) hit.value += o.amount;
    });
    return list;
  })();

  return (
    <div className="space-y-6">
      <PageHead
        title={t("Earnings & Reports")}
        subtitle={t("Sales summary, completed food orders and simulated payment history.")}
      />

      <DemoNote>{t("All amounts and transaction IDs are simulated demo figures.")}</DemoNote>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="card" label={t("Paid Sales")} value={inr(paid)} tone="success" />
        <StatCard icon="clock" label={t("Pending Payments")} value={inr(pending)} tone="warning" />
        <StatCard icon="check" label={t("Delivered Orders")} value={delivered} tone="primary" />
        <StatCard icon="cart" label={t("Total Orders")} value={orders.length} tone="info" />
      </div>

      <CardBox title={t("Monthly Sales (Last 6 Months)")}>
        <ColumnChart data={monthCols} formatValue={(v) => inr(v)} />
      </CardBox>

      <CardBox title={t("Order Payment History")}>
        <TableWrap empty={orders.length === 0} emptyTitle={t("No order history yet")}>
          <thead>
            <tr>
              <th className={thCls}>{t("Order ID")}</th>
              <th className={thCls}>{t("Customer")}</th>
              <th className={thCls}>{t("Items")}</th>
              <th className={thCls}>{t("Date")}</th>
              <th className={thCls}>{t("Method")}</th>
              <th className={thCls}>{t("Amount")}</th>
              <th className={thCls}>{t("Payment")}</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className={tdCls + " font-semibold text-deep"}>{o.id}</td>
                <td className={tdCls}>{o.customer.name}</td>
                <td className={tdCls + " max-w-xs truncate text-xs"}>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                <td className={tdCls + " text-xs"}>{fmtDate(o.createdAt, lang)}</td>
                <td className={tdCls}><StatusBadge status={o.payMethod} /></td>
                <td className={tdCls + " font-semibold text-primary"}>{inr(o.amount)}</td>
                <td className={tdCls}><StatusBadge status={o.payStatus} /></td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </CardBox>
    </div>
  );
}
