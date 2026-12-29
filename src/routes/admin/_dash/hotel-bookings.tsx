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
import type { BookingStatus, HotelBooking, PayStatus } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/hotel-bookings")({
  head: () => noindex("Hotel Booking Management"),
  component: AdminHotelBookings,
});

function AdminHotelBookings() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [payFilter, setPayFilter] = useState("all");
  const [view, setView] = useState<HotelBooking | null>(null);

  const list = db.hotelBookings
    .filter((b) => statusFilter === "all" || b.status === statusFilter)
    .filter((b) => payFilter === "all" || b.payStatus === payFilter)
    .filter((b) => {
      const h = db.hotels.find((x) => x.id === b.hotelId);
      const text = `${b.id} ${b.customer.name} ${b.customer.mobile} ${h?.name.en ?? ""} ${h?.name.mr ?? ""}`;
      return text.toLowerCase().includes(q.trim().toLowerCase());
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const updateStatus = async (b: HotelBooking, status: BookingStatus) => {
    if (status === "cancelled" || status === "rejected") {
      const ok = await confirmAsk({
        title: status === "cancelled" ? t("Cancel booking?") : t("Reject booking?"),
        message: `${b.id} — ${b.customer.name}`,
        confirmLabel: status === "cancelled" ? t("Cancel booking") : t("Reject"),
        danger: true,
      });
      if (!ok) return;
      patch("hotelBookings", b.id, { status, payStatus: payStatusOnCancel(b.payStatus) });
    } else {
      patch("hotelBookings", b.id, { status });
    }
    toast.success(t("Booking updated"));
  };

  return (
    <div>
      <PageHead
        title={t("Hotel Booking Management")}
        subtitle={t("View, confirm, reject or cancel stay bookings and track demo payments.")}
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search by booking ID, guest or hotel…")}>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All statuses")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="confirmed">{t("Confirmed")}</option>
          <option value="completed">{t("Completed")}</option>
          <option value="cancelled">{t("Cancelled")}</option>
          <option value="rejected">{t("Rejected")}</option>
        </Select>
        <Select value={payFilter} onChange={(e) => setPayFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All payments")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="paid">{t("Paid")}</option>
          <option value="refund-pending">{t("Refund pending")}</option>
          <option value="refunded">{t("Refunded")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No hotel bookings found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Ref")}</th>
            <th className={thCls}>{t("Guest")}</th>
            <th className={thCls}>{t("Hotel & Room")}</th>
            <th className={thCls}>{t("Dates")}</th>
            <th className={thCls}>{t("Amount")}</th>
            <th className={thCls}>{t("Payment")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((b) => {
            const hotel = db.hotels.find((h) => h.id === b.hotelId);
            const room = db.rooms.find((r) => r.id === b.roomId);
            return (
              <tr key={b.id} className="hover:bg-secondary/30">
                <td className={tdCls + " font-semibold text-deep"}>{b.id}</td>
                <td className={tdCls}>
                  <p className="font-medium text-deep">{b.customer.name}</p>
                  <p className="text-xs text-muted-foreground">{b.customer.mobile}</p>
                </td>
                <td className={tdCls}>
                  <p className="font-medium">{tx(hotel?.name)}</p>
                  <p className="text-xs text-muted-foreground">{tx(room?.name)} × {b.rooms}</p>
                </td>
                <td className={tdCls + " text-xs"}>
                  {fmtDate(b.checkIn, lang)} → {fmtDate(b.checkOut, lang)}
                </td>
                <td className={tdCls + " font-semibold text-primary"}>{inr(b.amount)}</td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1">
                    <StatusBadge status={b.payMethod} />
                    <StatusBadge status={b.payStatus} />
                  </div>
                </td>
                <td className={tdCls}><StatusBadge status={b.status} /></td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1.5">
                    <Btn size="sm" variant="soft" onClick={() => setView(b)}>
                      <Icon name="eye" size={14} /> {t("Details")}
                    </Btn>
                    {b.status === "pending" && (
                      <>
                        <Btn size="sm" variant="primary" onClick={() => updateStatus(b, "confirmed")}>{t("Approve")}</Btn>
                        <Btn size="sm" variant="danger" onClick={() => updateStatus(b, "rejected")}>{t("Reject")}</Btn>
                      </>
                    )}
                    {b.status === "confirmed" && (
                      <>
                        <Btn size="sm" variant="gold" onClick={() => updateStatus(b, "completed")}>{t("Complete")}</Btn>
                        <Btn size="sm" variant="ghost" onClick={() => updateStatus(b, "cancelled")}>{t("Cancel")}</Btn>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>

      <Modal open={!!view} onClose={() => setView(null)} title={view ? `${t("Booking")} ${view.id}` : ""}>
        {view && (
          <div className="space-y-4">
            <dl className="divide-y">
              <Row label={t("Guest name")}>{view.customer.name}</Row>
              <Row label={t("Mobile number")}>{view.customer.mobile}</Row>
              <Row label={t("Email")}>{view.customer.email}</Row>
              <Row label={t("Hotel")}>{tx(db.hotels.find((h) => h.id === view.hotelId)?.name)}</Row>
              <Row label={t("Room")}>{tx(db.rooms.find((r) => r.id === view.roomId)?.name)} × {view.rooms}</Row>
              <Row label={t("Guests")}>{view.guests}</Row>
              <Row label={t("Check-in")}>{fmtDate(view.checkIn, lang)}</Row>
              <Row label={t("Check-out")}>{fmtDate(view.checkOut, lang)}</Row>
              <Row label={t("Total amount")}>{inr(view.amount)}</Row>
              <Row label={t("Booking status")}><StatusBadge status={view.status} /></Row>
              <Row label={t("Payment method")}><StatusBadge status={view.payMethod} /></Row>
              <Row label={t("Payment status")}><StatusBadge status={view.payStatus} /></Row>
              {view.txnId && <Row label={t("Transaction ID (demo)")}>{view.txnId}</Row>}
              {view.note && <Row label={t("Note")}>{view.note}</Row>}
            </dl>
            <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
              <Field label={t("Update booking status")}>
                <Select
                  value={view.status}
                  onChange={(e) => {
                    const next = e.target.value as BookingStatus;
                    const nextPay = next === "cancelled" || next === "rejected" ? payStatusOnCancel(view.payStatus) : view.payStatus;
                    patch("hotelBookings", view.id, { status: next, payStatus: nextPay });
                    setView({ ...view, status: next, payStatus: nextPay });
                    toast.success(t("Booking updated"));
                  }}
                >
                  <option value="pending">{t("Pending")}</option>
                  <option value="confirmed">{t("Confirmed")}</option>
                  <option value="completed">{t("Completed")}</option>
                  <option value="cancelled">{t("Cancelled")}</option>
                  <option value="rejected">{t("Rejected")}</option>
                </Select>
              </Field>
              <Field label={t("Update payment status")}>
                <Select
                  value={view.payStatus}
                  onChange={(e) => {
                    const nextPay = e.target.value as PayStatus;
                    patch("hotelBookings", view.id, { payStatus: nextPay });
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
