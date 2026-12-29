import { Link, createFileRoute } from "@tanstack/react-router";
import { Btn, Icon, StatusBadge, btn, toast } from "@/components/kit";
import { BarChart, CardBox, PageHead, StatCard } from "@/components/dash/DashUi";
import { inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { isRevenue, payStatusOnCancel } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { patch, useDb, useSession } from "@/lib/store";
import type { FoodOrder, OrderStatus } from "@/lib/types";

export const Route = createFileRoute("/food-vendor/_dash/dashboard")({
  head: () => noindex("Food Vendor Dashboard"),
  component: FoodVendorDashboard,
});

function FoodVendorDashboard() {
  const { t, tx } = useT();
  const db = useDb();
  const session = useSession();
  const vid = session?.entityId || "v1";

  const vendor = db.vendors.find((v) => v.id === vid);
  const foods = db.foods.filter((f) => f.vendorId === vid);
  const orders = db.foodOrders.filter((o) => o.vendorId === vid).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const pending = orders.filter((o) => o.status === "pending");
  const active = orders.filter((o) => ["accepted", "preparing", "ready"].includes(o.status));
  const sales = orders.filter(isRevenue).reduce((n, o) => n + o.amount, 0);

  const act = (o: FoodOrder, status: OrderStatus) => {
    patch("foodOrders", o.id, {
      status,
      ...(status === "rejected" ? { payStatus: payStatusOnCancel(o.payStatus) } : {}),
    });
    toast.success(t("Order updated"));
  };

  return (
    <div className="space-y-6">
      <PageHead
        title={tx(vendor?.name) || t("Food Vendor Dashboard")}
        subtitle={t("Overview of your menu items, incoming food orders and simulated sales.")}
        action={
          <Link to="/food-vendor/menu" className={btn("gold", "sm")}>
            <Icon name="food" size={15} /> {t("Manage Menu")}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="food" label={t("Menu Items")} value={foods.length} hint={`${foods.filter((f) => f.available).length} ${t("available")}`} />
        <StatCard icon="cart" label={t("Total Orders")} value={orders.length} tone="info" />
        <StatCard icon="bell" label={t("Incoming Pending")} value={pending.length} hint={`${active.length} ${t("in kitchen")}`} tone={pending.length ? "warning" : "success"} />
        <StatCard icon="card" label={t("Paid Sales")} value={inr(sales)} hint={t("Simulated payments")} tone="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CardBox
          title={t("New Incoming Orders")}
          action={<Link to="/food-vendor/orders" className={btn("ghost", "sm")}>{t("View all")}</Link>}
        >
          {pending.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{t("No new orders waiting right now.")}</p>
          ) : (
            <div className="space-y-3">
              {pending.slice(0, 5).map((o) => (
                <div key={o.id} className="flex flex-col justify-between gap-3 rounded-2xl border bg-background/60 p-3.5 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="font-semibold text-deep">{o.customer.name} · {o.id}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")} · {inr(o.amount)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <Btn size="sm" variant="primary" onClick={() => act(o, "accepted")}>{t("Accept")}</Btn>
                    <Btn size="sm" variant="danger" onClick={() => act(o, "rejected")}>{t("Reject")}</Btn>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBox>

        <CardBox title={t("Popular Menu Items")}>
          <BarChart
            data={foods.slice(0, 6).map((f) => ({
              label: tx(f.name),
              value: orders.reduce((n, o) => n + (o.items.find((i) => i.foodId === f.id)?.qty ?? 0), 0),
            }))}
          />
          <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm">
            <span className="text-muted-foreground">{t("Vendor Status")}</span>
            <StatusBadge status={vendor?.active ? "active" : "inactive"} />
          </div>
        </CardBox>
      </div>
    </div>
  );
}
