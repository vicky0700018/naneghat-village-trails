import { createFileRoute } from "@tanstack/react-router";
import { DemoNote, StatusBadge } from "@/components/kit";
import { CardBox, ColumnChart, PageHead, StatCard, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { fmtDate, inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { isRevenue } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { useDb, useSession } from "@/lib/store";

export const Route = createFileRoute("/hotel-owner/_dash/earnings")({
  head: () => noindex("Hotel Earnings & Reports"),
  component: HotelOwnerEarnings,
});

function HotelOwnerEarnings() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const session = useSession();
  const hid = session?.entityId || "h1";
  const bookings = db.hotelBookings.filter((b) => b.hotelId === hid).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const paid = bookings.filter(isRevenue).reduce((n, b) => n + b.amount, 0);
  const pending = bookings.filter((b) => b.payStatus === "pending").reduce((n, b) => n + b.amount, 0);
  const refunded = bookings.filter((b) => b.payStatus === "refunded" || b.payStatus === "refund-pending").reduce((n, b) => n + b.amount, 0);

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
    bookings.filter(isRevenue).forEach((b) => {
      const hit = list.find((m) => m.key === b.createdAt.slice(0, 7));
      if (hit) hit.value += b.amount;
    });
    return list;
  })();

  return (
    <div className="space-y-6">
      <PageHead
        title={t("Earnings & Reports")}
        subtitle={t("Summary of completed payments, pending cash arrivals and booking history.")}
      />

      <DemoNote>{t("All amounts and transaction IDs are simulated demo figures.")}</DemoNote>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="card" label={t("Paid Earnings")} value={inr(paid)} tone="success" />
        <StatCard icon="clock" label={t("Pending Payments")} value={inr(pending)} tone="warning" />
        <StatCard icon="info" label={t("Refunds / Pending")} value={inr(refunded)} tone="info" />
        <StatCard icon="calendar" label={t("Total Bookings")} value={bookings.length} />
      </div>

      <CardBox title={t("Monthly Earnings (Last 6 Months)")}>
        <ColumnChart data={monthCols} formatValue={(v) => inr(v)} />
      </CardBox>

      <CardBox title={t("Booking Payment History")}>
        <TableWrap empty={bookings.length === 0} emptyTitle={t("No booking history yet")}>
          <thead>
            <tr>
              <th className={thCls}>{t("Ref")}</th>
              <th className={thCls}>{t("Guest")}</th>
              <th className={thCls}>{t("Room")}</th>
              <th className={thCls}>{t("Date")}</th>
              <th className={thCls}>{t("Method")}</th>
              <th className={thCls}>{t("Amount")}</th>
              <th className={thCls}>{t("Payment")}</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className={tdCls + " font-semibold text-deep"}>{b.id}</td>
                <td className={tdCls}>{b.customer.name}</td>
                <td className={tdCls}>{tx(db.rooms.find((r) => r.id === b.roomId)?.name)}</td>
                <td className={tdCls + " text-xs"}>{fmtDate(b.createdAt, lang)}</td>
                <td className={tdCls}><StatusBadge status={b.payMethod} /></td>
                <td className={tdCls + " font-semibold text-primary"}>{inr(b.amount)}</td>
                <td className={tdCls}><StatusBadge status={b.payStatus} /></td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </CardBox>
    </div>
  );
}
