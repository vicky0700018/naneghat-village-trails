import { Link, createFileRoute } from "@tanstack/react-router";
import { Btn, Icon, StatusBadge, btn, toast } from "@/components/kit";
import { BarChart, CardBox, PageHead, StatCard } from "@/components/dash/DashUi";
import { fmtDate, inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { isRevenue, payStatusOnCancel } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { patch, useDb, useSession } from "@/lib/store";
import type { BookingStatus, HotelBooking } from "@/lib/types";

export const Route = createFileRoute("/hotel-owner/_dash/dashboard")({
  head: () => noindex("Hotel Owner Dashboard"),
  component: HotelOwnerDashboard,
});

function HotelOwnerDashboard() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const session = useSession();
  const hid = session?.entityId || "h1";

  const hotel = db.hotels.find((h) => h.id === hid);
  const rooms = db.rooms.filter((r) => r.hotelId === hid);
  const bookings = db.hotelBookings.filter((b) => b.hotelId === hid).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const pending = bookings.filter((b) => b.status === "pending");
  const confirmed = bookings.filter((b) => b.status === "confirmed" || b.status === "completed");
  const earnings = bookings.filter(isRevenue).reduce((n, b) => n + b.amount, 0);

  const act = (b: HotelBooking, status: BookingStatus) => {
    patch("hotelBookings", b.id, {
      status,
      ...(status === "rejected" ? { payStatus: payStatusOnCancel(b.payStatus) } : {}),
    });
    toast.success(t("Booking updated"));
  };

  return (
    <div className="space-y-6">
      <PageHead
        title={tx(hotel?.name) || t("Hotel Dashboard")}
        subtitle={t("Overview of your rooms, guest booking requests and simulated earnings.")}
        action={
          <Link to="/hotel-owner/rooms" className={btn("gold", "sm")}>
            <Icon name="bed" size={15} /> {t("Manage Rooms")}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="bed" label={t("Room Categories")} value={rooms.length} hint={`${rooms.filter((r) => r.available).length} ${t("available")}`} />
        <StatCard icon="calendar" label={t("Total Bookings")} value={bookings.length} tone="info" />
        <StatCard icon="clock" label={t("Pending Requests")} value={pending.length} tone={pending.length ? "warning" : "success"} />
        <StatCard icon="card" label={t("Paid Earnings")} value={inr(earnings)} hint={t("Simulated payments")} tone="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CardBox
          title={t("Pending Booking Requests")}
          action={<Link to="/hotel-owner/bookings" className={btn("ghost", "sm")}>{t("View all")}</Link>}
        >
          {pending.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{t("No pending booking requests right now.")}</p>
          ) : (
            <div className="space-y-3">
              {pending.slice(0, 5).map((b) => {
                const room = rooms.find((r) => r.id === b.roomId);
                return (
                  <div key={b.id} className="flex flex-col justify-between gap-3 rounded-2xl border bg-background/60 p-3.5 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-semibold text-deep">{b.customer.name} · {b.id}</p>
                      <p className="text-xs text-muted-foreground">
                        {tx(room?.name)} × {b.rooms} · {fmtDate(b.checkIn, lang)} → {fmtDate(b.checkOut, lang)} · {inr(b.amount)}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <Btn size="sm" variant="primary" onClick={() => act(b, "confirmed")}>{t("Approve")}</Btn>
                      <Btn size="sm" variant="danger" onClick={() => act(b, "rejected")}>{t("Reject")}</Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardBox>

        <CardBox title={t("Bookings by Room Type")}>
          <BarChart
            data={rooms.map((r) => ({
              label: tx(r.name),
              value: bookings.filter((b) => b.roomId === r.id).length,
            }))}
          />
          <div className="mt-5 grid grid-cols-2 gap-3 border-t pt-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">{t("Confirmed / Completed")}</p>
              <p className="font-display text-xl font-semibold text-success">{confirmed.length}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("Hotel Status")}</p>
              <div className="mt-1"><StatusBadge status={hotel?.available ? "available" : "unavailable"} /></div>
            </div>
          </div>
        </CardBox>
      </div>
    </div>
  );
}
