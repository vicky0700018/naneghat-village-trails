import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, Input, Select } from "@/components/kit";
import { BarChart, CardBox, ColumnChart, DonutBreakdown, PageHead, StatCard, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { addDays, inr, todayIso } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { isRevenue, statusGroup } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { useDb } from "@/lib/store";
import type { BookingStatus, OrderStatus, PayStatus } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/reports")({
  head: () => noindex("Reports & Analytics"),
  component: AdminReports,
});

type RecordItem = {
  id: string;
  type: "hotel" | "food" | "tour";
  amount: number;
  status: BookingStatus | OrderStatus;
  payStatus: PayStatus;
  createdAt: string;
  partnerId: string;
};

function AdminReports() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const today = todayIso();
  const [period, setPeriod] = useState<"daily" | "monthly" | "yearly" | "custom">("monthly");
  const [typeFilter, setTypeFilter] = useState<"all" | "hotel" | "food" | "tour">("all");
  const [fromDate, setFromDate] = useState(addDays(today, -90));
  const [toDate, setToDate] = useState(today);

  const all: RecordItem[] = [
    ...db.hotelBookings.map((b) => ({
      id: b.id,
      type: "hotel" as const,
      amount: b.amount,
      status: b.status,
      payStatus: b.payStatus,
      createdAt: b.createdAt,
      partnerId: b.hotelId,
    })),
    ...db.foodOrders.map((o) => ({
      id: o.id,
      type: "food" as const,
      amount: o.amount,
      status: o.status,
      payStatus: o.payStatus,
      createdAt: o.createdAt,
      partnerId: o.vendorId,
    })),
    ...db.tourBookings.map((b) => ({
      id: b.id,
      type: "tour" as const,
      amount: b.amount,
      status: b.status,
      payStatus: b.payStatus,
      createdAt: b.createdAt,
      partnerId: b.packageId,
    })),
  ];

  const minDay =
    period === "daily"
      ? addDays(today, -14)
      : period === "monthly"
        ? addDays(today, -180)
        : period === "yearly"
          ? addDays(today, -365)
          : fromDate;
  const maxDay = period === "custom" ? toDate : today;

  const filtered = all
    .filter((r) => typeFilter === "all" || r.type === typeFilter)
    .filter((r) => {
      const day = r.createdAt.slice(0, 10);
      return (!minDay || day >= minDay) && (!maxDay || day <= maxDay);
    });

  const confirmed = filtered.filter((r) => statusGroup(r.status) === "confirmed").length;
  const pending = filtered.filter((r) => statusGroup(r.status) === "pending").length;
  const cancelled = filtered.filter((r) => statusGroup(r.status) === "cancelled").length;

  const hotelRev = filtered.filter((r) => r.type === "hotel" && isRevenue(r)).reduce((n, r) => n + r.amount, 0);
  const foodRev = filtered.filter((r) => r.type === "food" && isRevenue(r)).reduce((n, r) => n + r.amount, 0);
  const tourRev = filtered.filter((r) => r.type === "tour" && isRevenue(r)).reduce((n, r) => n + r.amount, 0);
  const totalRev = hotelRev + foodRev + tourRev;

  // Timeline buckets
  const buckets = (() => {
    const map = new Map<string, number>();
    if (period === "daily") {
      for (let i = 6; i >= 0; i--) map.set(addDays(today, -i), 0);
      filtered.filter(isRevenue).forEach((r) => {
        const d = r.createdAt.slice(0, 10);
        if (map.has(d)) map.set(d, (map.get(d) ?? 0) + r.amount);
      });
      return [...map.entries()].map(([k, v]) => ({ label: k.slice(5), value: v }));
    }
    if (period === "yearly") {
      filtered.filter(isRevenue).forEach((r) => {
        const y = r.createdAt.slice(0, 4);
        map.set(y, (map.get(y) ?? 0) + r.amount);
      });
      return [...map.entries()].sort().map(([k, v]) => ({ label: k, value: v }));
    }
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      map.set(d.toISOString().slice(0, 7), 0);
    }
    filtered.filter(isRevenue).forEach((r) => {
      const m = r.createdAt.slice(0, 7);
      map.set(m, (map.get(m) ?? 0) + r.amount);
    });
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([k, v]) => ({
        label: new Date(k + "-01T00:00:00Z").toLocaleDateString(lang === "mr" ? "mr-IN" : "en-IN", { month: "short", year: "2-digit" }),
        value: v,
      }));
  })();

  const vendorPerf = db.vendors.map((v) => {
    const orders = filtered.filter((r) => r.type === "food" && r.partnerId === v.id);
    const rev = orders.filter(isRevenue).reduce((n, r) => n + r.amount, 0);
    return { id: v.id, name: tx(v.name), orders: orders.length, rev };
  }).sort((a, b) => b.rev - a.rev);

  const hotelPerf = db.hotels.map((h) => {
    const bks = filtered.filter((r) => r.type === "hotel" && r.partnerId === h.id);
    const rev = bks.filter(isRevenue).reduce((n, r) => n + r.amount, 0);
    return { id: h.id, name: tx(h.name), bookings: bks.length, rev };
  }).sort((a, b) => b.rev - a.rev);

  return (
    <div className="space-y-6">
      <PageHead
        title={t("Reports & Analytics")}
        subtitle={t("Daily, monthly, yearly and date-range booking and simulated revenue reports.")}
      />

      <div className="grid gap-3 rounded-2xl border bg-card p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
        <Field label={t("Period")}>
          <Select value={period} onChange={(e) => setPeriod(e.target.value as typeof period)}>
            <option value="daily">{t("Daily (Last 14 days)")}</option>
            <option value="monthly">{t("Monthly (Last 6 months)")}</option>
            <option value="yearly">{t("Yearly (Last 12 months)")}</option>
            <option value="custom">{t("Custom date range")}</option>
          </Select>
        </Field>
        <Field label={t("Booking type")}>
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}>
            <option value="all">{t("All bookings & orders")}</option>
            <option value="hotel">{t("Hotel bookings")}</option>
            <option value="food">{t("Food orders")}</option>
            <option value="tour">{t("Tour bookings")}</option>
          </Select>
        </Field>
        {period === "custom" && (
          <>
            <Field label={t("From date")}>
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            </Field>
            <Field label={t("To date")}>
              <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
            </Field>
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="file" label={t("Total Bookings")} value={filtered.length} />
        <StatCard icon="check" label={t("Confirmed Bookings")} value={confirmed} tone="success" />
        <StatCard icon="clock" label={t("Pending Bookings")} value={pending} tone="warning" />
        <StatCard icon="x" label={t("Cancelled Bookings")} value={cancelled} tone="danger" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="home" label={t("Hotel Revenue")} value={inr(hotelRev)} tone="primary" />
        <StatCard icon="food" label={t("Food Revenue")} value={inr(foodRev)} tone="gold" />
        <StatCard icon="mountain" label={t("Tour Revenue")} value={inr(tourRev)} tone="info" />
        <StatCard icon="card" label={t("Overall Revenue")} value={inr(totalRev)} tone="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CardBox title={t("Revenue Trend")}>
          <ColumnChart data={buckets} formatValue={(v) => inr(v)} />
        </CardBox>
        <CardBox title={t("Status & Revenue Breakdown")}>
          <div className="grid gap-6 sm:grid-cols-2">
            <DonutBreakdown
              centerLabel={t("Total")}
              centerValue={String(filtered.length)}
              segments={[
                { label: t("Confirmed"), value: confirmed, color: "var(--success)" },
                { label: t("Pending"), value: pending, color: "var(--warning)" },
                { label: t("Cancelled"), value: cancelled, color: "var(--destructive)" },
              ]}
            />
            <BarChart
              data={[
                { label: t("Hotel Revenue"), value: hotelRev, color: "bg-primary" },
                { label: t("Tour Revenue"), value: tourRev, color: "bg-gold" },
                { label: t("Food Revenue"), value: foodRev, color: "bg-earth" },
              ]}
              formatValue={(v) => inr(v)}
            />
          </div>
        </CardBox>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CardBox title={t("Hotel Performance")}>
          <TableWrap empty={hotelPerf.length === 0} emptyTitle={t("No hotel data")}>
            <thead>
              <tr>
                <th className={thCls}>{t("Hotel")}</th>
                <th className={thCls}>{t("Bookings")}</th>
                <th className={thCls}>{t("Paid Revenue")}</th>
              </tr>
            </thead>
            <tbody>
              {hotelPerf.map((h) => (
                <tr key={h.id}>
                  <td className={tdCls + " font-semibold text-deep"}>{h.name}</td>
                  <td className={tdCls}>{h.bookings}</td>
                  <td className={tdCls + " font-semibold text-primary"}>{inr(h.rev)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </CardBox>

        <CardBox title={t("Vendor Performance")}>
          <TableWrap empty={vendorPerf.length === 0} emptyTitle={t("No vendor data")}>
            <thead>
              <tr>
                <th className={thCls}>{t("Vendor")}</th>
                <th className={thCls}>{t("Orders")}</th>
                <th className={thCls}>{t("Paid Revenue")}</th>
              </tr>
            </thead>
            <tbody>
              {vendorPerf.map((v) => (
                <tr key={v.id}>
                  <td className={tdCls + " font-semibold text-deep"}>{v.name}</td>
                  <td className={tdCls}>{v.orders}</td>
                  <td className={tdCls + " font-semibold text-primary"}>{inr(v.rev)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </CardBox>
      </div>
    </div>
  );
}
