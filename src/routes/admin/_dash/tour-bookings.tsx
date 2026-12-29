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
import type { BookingStatus, PayStatus, TourBooking } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/tour-bookings")({
  head: () => noindex("Tour Booking Management"),
  component: AdminTourBookings,
});

function AdminTourBookings() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [view, setView] = useState<TourBooking | null>(null);

  const list = db.tourBookings
    .filter((b) => statusFilter === "all" || b.status === statusFilter)
    .filter((b) => {
      const p = db.packages.find((x) => x.id === b.packageId);
      const text = `${b.id} ${b.customer.name} ${b.customer.mobile} ${p?.name.en ?? ""} ${p?.name.mr ?? ""}`;
      return text.toLowerCase().includes(q.trim().toLowerCase());
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const updateStatus = async (b: TourBooking, status: BookingStatus) => {
    if (status === "cancelled" || status === "rejected") {
      const ok = await confirmAsk({
        title: status === "cancelled" ? t("Cancel booking?") : t("Reject booking?"),
        message: `${b.id} — ${b.customer.name}`,
        confirmLabel: status === "cancelled" ? t("Cancel booking") : t("Reject"),
        danger: true,
      });
      if (!ok) return;
      patch("tourBookings", b.id, { status, payStatus: payStatusOnCancel(b.payStatus) });
    } else {
      patch("tourBookings", b.id, { status });
    }
    toast.success(t("Tour booking updated"));
  };

  return (
    <div>
      <PageHead
        title={t("Tour Booking Management")}
        subtitle={t("Approve, reject or complete trekking and tour package bookings.")}
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search tour ID, participant or package…")}>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All statuses")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="confirmed">{t("Confirmed")}</option>
          <option value="completed">{t("Completed")}</option>
          <option value="cancelled">{t("Cancelled")}</option>
          <option value="rejected">{t("Rejected")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No tour bookings found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Ref")}</th>
            <th className={thCls}>{t("Customer")}</th>
            <th className={thCls}>{t("Package")}</th>
            <th className={thCls}>{t("Travel date")}</th>
            <th className={thCls}>{t("Participants")}</th>
            <th className={thCls}>{t("Amount")}</th>
            <th className={thCls}>{t("Payment")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((b) => {
            const pkg = db.packages.find((p) => p.id === b.packageId);
            return (
              <tr key={b.id} className="hover:bg-secondary/30">
                <td className={tdCls + " font-semibold text-deep"}>{b.id}</td>
                <td className={tdCls}>
                  <p className="font-medium text-deep">{b.customer.name}</p>
                  <p className="text-xs text-muted-foreground">{b.customer.mobile}</p>
                </td>
                <td className={tdCls}>{tx(pkg?.name)}</td>
                <td className={tdCls}>{fmtDate(b.date, lang)}</td>
                <td className={tdCls}>{b.participants}</td>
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
                        <Btn size="sm" variant="primary" onClick={() => updateStatus(b, "confirmed")}>{t("Approve")}</Btn>
                        <Btn size="sm" variant="danger" onClick={() => updateStatus(b, "rejected")}>{t("Reject")}</Btn>
                      </>
                    )}
                    {b.status === "confirmed" && (
                      <Btn size="sm" variant="gold" onClick={() => updateStatus(b, "completed")}>{t("Complete")}</Btn>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>

      <Modal open={!!view} onClose={() => setView(null)} title={view ? `${t("Tour Booking")} ${view.id}` : ""}>
        {view && (
          <div className="space-y-4">
            <dl className="divide-y">
              <Row label={t("Customer")}>{view.customer.name}</Row>
              <Row label={t("Mobile number")}>{view.customer.mobile}</Row>
              <Row label={t("Email")}>{view.customer.email}</Row>
              <Row label={t("Package")}>{tx(db.packages.find((p) => p.id === view.packageId)?.name)}</Row>
              <Row label={t("Travel date")}>{fmtDate(view.date, lang)}</Row>
              <Row label={t("Participants")}>{view.participants}</Row>
              <Row label={t("Total amount")}>{inr(view.amount)}</Row>
              <Row label={t("Status")}><StatusBadge status={view.status} /></Row>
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
                    patch("tourBookings", view.id, { status: next, payStatus: nextPay });
                    setView({ ...view, status: next, payStatus: nextPay });
                    toast.success(t("Tour booking updated"));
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
                    patch("tourBookings", view.id, { payStatus: nextPay });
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
