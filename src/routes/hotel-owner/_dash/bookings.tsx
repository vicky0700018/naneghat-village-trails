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
import type { BookingStatus, HotelBooking } from "@/lib/types";

export const Route = createFileRoute("/hotel-owner/_dash/bookings")({
  head: () => noindex("Hotel Bookings"),
  component: HotelOwnerBookings,
});

function HotelOwnerBookings() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const session = useSession();
  const hid = session?.entityId || "h1";
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [view, setView] = useState<HotelBooking | null>(null);

  const list = db.hotelBookings
    .filter((b) => b.hotelId === hid)
    .filter((b) => statusFilter === "all" || b.status === statusFilter)
    .filter((b) => `${b.id} ${b.customer.name} ${b.customer.mobile}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const setStatus = async (b: HotelBooking, status: BookingStatus) => {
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
        title={t("Booking Management")}
        subtitle={t("Review guest booking requests, confirm stays and record cash payments.")}
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search by booking ID or guest…")}>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All statuses")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="confirmed">{t("Confirmed")}</option>
          <option value="completed">{t("Completed")}</option>
          <option value="cancelled">{t("Cancelled")}</option>
          <option value="rejected">{t("Rejected")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No bookings found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Ref")}</th>
            <th className={thCls}>{t("Guest")}</th>
            <th className={thCls}>{t("Room")}</th>
            <th className={thCls}>{t("Dates")}</th>
            <th className={thCls}>{t("Amount")}</th>
            <th className={thCls}>{t("Payment")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((b) => {
            const room = db.rooms.find((r) => r.id === b.roomId);
            return (
              <tr key={b.id} className="hover:bg-secondary/30">
                <td className={tdCls + " font-semibold text-deep"}>{b.id}</td>
                <td className={tdCls}>
                  <p className="font-medium text-deep">{b.customer.name}</p>
                  <p className="text-xs text-muted-foreground">{b.customer.mobile}</p>
                </td>
                <td className={tdCls}>{tx(room?.name)} × {b.rooms}</td>
                <td className={tdCls + " text-xs"}>{fmtDate(b.checkIn, lang)} → {fmtDate(b.checkOut, lang)}</td>
                <td className={tdCls + " font-semibold text-primary"}>{inr(b.amount)}</td>
                <td className={tdCls}><StatusBadge status={b.payStatus} /></td>
                <td className={tdCls}><StatusBadge status={b.status} /></td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1.5">
                    <Btn size="sm" variant="soft" onClick={() => setView(b)}>
                      <Icon name="eye" size={14} /> {t("Details")}
                    </Btn>
                    {b.status === "pending" && (
                      <>
                        <Btn size="sm" variant="primary" onClick={() => setStatus(b, "confirmed")}>{t("Approve")}</Btn>
                        <Btn size="sm" variant="danger" onClick={() => setStatus(b, "rejected")}>{t("Reject")}</Btn>
                      </>
                    )}
                    {b.status === "confirmed" && (
                      <Btn size="sm" variant="gold" onClick={() => setStatus(b, "completed")}>{t("Complete")}</Btn>
                    )}
                    {b.payStatus === "pending" && b.status !== "cancelled" && b.status !== "rejected" && (
                      <Btn
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          patch("hotelBookings", b.id, { payStatus: "paid", txnId: b.txnId || txn() });
                          toast.success(t("Marked as paid"));
                        }}
                      >
                        {t("Mark paid")}
                      </Btn>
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
          <dl className="divide-y">
            <Row label={t("Guest name")}>{view.customer.name}</Row>
            <Row label={t("Mobile number")}>{view.customer.mobile}</Row>
            <Row label={t("Email")}>{view.customer.email}</Row>
            <Row label={t("Room")}>{tx(db.rooms.find((r) => r.id === view.roomId)?.name)} × {view.rooms}</Row>
            <Row label={t("Guests")}>{view.guests}</Row>
            <Row label={t("Check-in")}>{fmtDate(view.checkIn, lang)}</Row>
            <Row label={t("Check-out")}>{fmtDate(view.checkOut, lang)}</Row>
            <Row label={t("Total amount")}>{inr(view.amount)}</Row>
            <Row label={t("Status")}><StatusBadge status={view.status} /></Row>
            <Row label={t("Payment method")}><StatusBadge status={view.payMethod} /></Row>
            <Row label={t("Payment status")}><StatusBadge status={view.payStatus} /></Row>
            {view.note && <Row label={t("Note")}>{view.note}</Row>}
          </dl>
        )}
      </Modal>
    </div>
  );
}
