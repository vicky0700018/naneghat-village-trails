import { Link, createFileRoute } from "@tanstack/react-router";
import { Icon, StatusBadge, btn } from "@/components/kit";
import { BarChart, CardBox, ColumnChart, DonutBreakdown, PageHead, StatCard } from "@/components/dash/DashUi";
import { fmtDate, inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { isRevenue, statusGroup } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/admin/_dash/dashboard")({
  head: () => noindex("Admin Dashboard"),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { t, tx, lang } = useT();
  const db = useDb();

  const hotelRev = db.hotelBookings.filter(isRevenue).reduce((n, b) => n + b.amount, 0);
  const foodRev = db.foodOrders.filter(isRevenue).reduce((n, o) => n + o.amount, 0);
  const tourRev = db.tourBookings.filter(isRevenue).reduce((n, b) => n + b.amount, 0);
  const totalRev = hotelRev + foodRev + tourRev;

  const pendingHotels = db.hotels.filter((h) => h.status === "pending");
  const pendingVendors = db.vendors.filter((v) => v.status === "pending");
  const pendingReviews = db.reviews.filter((r) => r.status === "pending");
  const pendingBookings =
    db.hotelBookings.filter((b) => b.status === "pending").length +
    db.foodOrders.filter((o) => o.status === "pending").length +
    db.tourBookings.filter((b) => b.status === "pending").length;
  const pendingApprovals = pendingHotels.length + pendingVendors.length + pendingReviews.length + pendingBookings;

  const ownerCount = new Set(db.hotels.map((h) => h.ownerName.trim().toLowerCase())).size;

  // Last 6 months revenue chart
  const monthCols = (() => {
    const now = new Date();
    const list: { key: string; label: string; value: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString(lang === "mr" ? "mr-IN" : "en-IN", { month: "short" });
      list.push({ key, label, value: 0 });
    }
    const add = (iso: string, amt: number) => {
      const k = iso.slice(0, 7);
      const hit = list.find((m) => m.key === k);
      if (hit) hit.value += amt;
    };
    db.hotelBookings.filter(isRevenue).forEach((b) => add(b.createdAt, b.amount));
    db.foodOrders.filter(isRevenue).forEach((o) => add(o.createdAt, o.amount));
    db.tourBookings.filter(isRevenue).forEach((b) => add(b.createdAt, b.amount));
    return list;
  })();

  const allStatuses = [
    ...db.hotelBookings.map((b) => statusGroup(b.status)),
    ...db.foodOrders.map((o) => statusGroup(o.status)),
    ...db.tourBookings.map((b) => statusGroup(b.status)),
  ];
  const confirmedCount = allStatuses.filter((s) => s === "confirmed").length;
  const pendingCount = allStatuses.filter((s) => s === "pending").length;
  const cancelledCount = allStatuses.filter((s) => s === "cancelled").length;

  const recent = [
    ...db.hotelBookings.map((b) => ({
      id: b.id,
      kind: t("Hotel"),
      who: b.customer.name,
      amount: b.amount,
      status: b.status,
      at: b.createdAt,
      to: "/admin/hotel-bookings" as const,
    })),
    ...db.foodOrders.map((o) => ({
      id: o.id,
      kind: t("Food"),
      who: o.customer.name,
      amount: o.amount,
      status: o.status,
      at: o.createdAt,
      to: "/admin/food-orders" as const,
    })),
    ...db.tourBookings.map((b) => ({
      id: b.id,
      kind: t("Tour"),
      who: b.customer.name,
      amount: b.amount,
      status: b.status,
      at: b.createdAt,
      to: "/admin/tour-bookings" as const,
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <PageHead
        title={t("Dashboard Overview")}
        subtitle={t("Live summary of stays, local food, trekking packages, partners and demo revenue.")}
        action={
          <Link to="/admin/reports" className={btn("primary", "sm")}>
            <Icon name="chart" size={15} /> {t("View Reports")}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard icon="home" label={t("Total Hotels")} value={db.hotels.length} hint={`${db.hotels.filter((h) => h.status === "approved").length} ${t("approved")}`} />
        <StatCard icon="shield" label={t("Total Hotel Owners")} value={ownerCount} tone="info" />
        <StatCard icon="users" label={t("Total Food Vendors")} value={db.vendors.length} hint={`${db.vendors.filter((v) => v.status === "approved").length} ${t("approved")}`} tone="gold" />
        <StatCard icon="user" label={t("Registered Customers")} value={db.customers.length} tone="primary" />
        <StatCard icon="card" label={t("Total Revenue")} value={inr(totalRev)} hint={t("Simulated paid total")} tone="success" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="calendar" label={t("Hotel Bookings")} value={db.hotelBookings.length} />
        <StatCard icon="cart" label={t("Food Orders")} value={db.foodOrders.length} tone="gold" />
        <StatCard icon="mountain" label={t("Tour Bookings")} value={db.tourBookings.length} tone="info" />
        <StatCard icon="bell" label={t("Pending Approvals")} value={pendingApprovals} hint={t("Hotels, vendors, reviews & bookings")} tone={pendingApprovals > 0 ? "warning" : "success"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CardBox title={t("Monthly Revenue (Last 6 Months)")} subtitle={t("Paid hotel bookings, food orders and tour packages")}>
          <ColumnChart data={monthCols} formatValue={(v) => inr(v)} />
        </CardBox>

        <CardBox title={t("Revenue & Booking Mix")}>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-3 text-xs font-semibold tracking-wide text-earth uppercase">{t("Revenue by category")}</p>
              <BarChart
                data={[
                  { label: t("Hotels & Homestays"), value: hotelRev, color: "bg-primary" },
                  { label: t("Tour Packages"), value: tourRev, color: "bg-gold" },
                  { label: t("Local Food"), value: foodRev, color: "bg-earth" },
                ]}
                formatValue={(v) => inr(v)}
              />
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold tracking-wide text-earth uppercase">{t("Booking status")}</p>
              <DonutBreakdown
                centerLabel={t("Total")}
                centerValue={String(allStatuses.length)}
                segments={[
                  { label: t("Confirmed"), value: confirmedCount, color: "var(--success)" },
                  { label: t("Pending"), value: pendingCount, color: "var(--warning)" },
                  { label: t("Cancelled"), value: cancelledCount, color: "var(--destructive)" },
                ]}
              />
            </div>
          </div>
        </CardBox>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <CardBox
          title={t("Recent Activities")}
          action={
            <Link to="/admin/hotel-bookings" className={btn("ghost", "sm")}>
              {t("View all")}
            </Link>
          }
        >
          <div className="divide-y">
            {recent.map((r) => (
              <Link key={r.id} to={r.to} className="flex items-center justify-between gap-3 py-3 transition hover:bg-secondary/40">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-deep">
                    {r.id} · {r.who}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {r.kind} · {fmtDate(r.at, lang)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-semibold text-primary">{inr(r.amount)}</span>
                  <StatusBadge status={r.status} />
                </div>
              </Link>
            ))}
          </div>
        </CardBox>

        <CardBox title={t("Pending Approvals")}>
          <div className="space-y-3 text-sm">
            {pendingHotels.map((h) => (
              <Link key={h.id} to="/admin/hotels" className="flex items-center justify-between gap-3 rounded-xl border bg-warning/10 p-3 hover:bg-warning/15">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-deep">{tx(h.name)}</p>
                  <p className="text-xs text-muted-foreground">{t("Hotel registration")} · {h.ownerName}</p>
                </div>
                <StatusBadge status="pending" />
              </Link>
            ))}
            {pendingVendors.map((v) => (
              <Link key={v.id} to="/admin/vendors" className="flex items-center justify-between gap-3 rounded-xl border bg-warning/10 p-3 hover:bg-warning/15">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-deep">{tx(v.name)}</p>
                  <p className="text-xs text-muted-foreground">{t("Vendor registration")} · {v.ownerName}</p>
                </div>
                <StatusBadge status="pending" />
              </Link>
            ))}
            {pendingReviews.map((r) => (
              <Link key={r.id} to="/admin/reviews" className="flex items-center justify-between gap-3 rounded-xl border bg-secondary/70 p-3 hover:bg-secondary">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-deep">{r.name} ({r.rating}★)</p>
                  <p className="truncate text-xs text-muted-foreground">{tx(r.text)}</p>
                </div>
                <StatusBadge status="pending" />
              </Link>
            ))}
            {pendingHotels.length + pendingVendors.length + pendingReviews.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">{t("No pending partner or review approvals.")}</p>
            )}
          </div>
        </CardBox>
      </div>
    </div>
  );
}
