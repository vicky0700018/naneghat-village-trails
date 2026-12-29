import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Icon, Modal, PersonFields, StatusBadge, confirmAsk, personErrors, toast, type Errors } from "@/components/kit";
import { Row } from "@/components/site/booking";
import { FilterBar, PageHead, SortSelect, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { fmtDate, inr, uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { remove, upsert, useDb } from "@/lib/store";
import type { Customer, Person } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/customers")({
  head: () => noindex("Customer Management"),
  component: AdminCustomers,
});

function AdminCustomers() {
  const { t, lang } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [view, setView] = useState<Customer | null>(null);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const norm = (m: string) => m.replace(/\D/g, "").slice(-10);

  const statsFor = (c: Customer) => {
    const m = norm(c.mobile);
    const hb = db.hotelBookings.filter((b) => norm(b.customer.mobile) === m);
    const fo = db.foodOrders.filter((o) => norm(o.customer.mobile) === m);
    const tb = db.tourBookings.filter((b) => norm(b.customer.mobile) === m);
    const total = [...hb, ...fo, ...tb].filter((x) => x.payStatus === "paid").reduce((n, x) => n + x.amount, 0);
    return { hb, fo, tb, total, count: hb.length + fo.length + tb.length };
  };

  const list = db.customers
    .filter((c) => `${c.name} ${c.mobile} ${c.email}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt)));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const err = personErrors(editing, t);
    setErrors(err);
    if (Object.keys(err).length) return;
    const item: Customer = {
      ...editing,
      id: editing.id || uid("C"),
      name: editing.name.trim(),
      mobile: editing.mobile.trim(),
      email: editing.email.trim(),
      createdAt: editing.createdAt || new Date().toISOString(),
    };
    upsert("customers", item);
    toast.success(t("Customer saved"));
    setEditing(null);
  };

  const del = async (c: Customer) => {
    if (
      await confirmAsk({
        title: t("Delete customer?"),
        message: `${c.name} ${t("will be removed from the customer directory.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      remove("customers", c.id);
      toast.info(t("Customer deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Customer Management")}
        subtitle={t("View registered guests, contact details, booking and food order history.")}
        action={
          <Btn
            variant="gold"
            onClick={() => {
              setErrors({});
              setEditing({ id: "", name: "", mobile: "", email: "", createdAt: new Date().toISOString() });
            }}
          >
            <Icon name="plus" size={16} /> {t("Add Customer")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search by name, mobile or email…")}>
        <SortSelect
          value={sort}
          onChange={setSort}
          options={[
            { value: "new", label: t("Newest first") },
            { value: "name", label: t("Name A–Z") },
          ]}
        />
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No customers found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Customer")}</th>
            <th className={thCls}>{t("Mobile number")}</th>
            <th className={thCls}>{t("Email")}</th>
            <th className={thCls}>{t("Activity")}</th>
            <th className={thCls}>{t("Paid spend")}</th>
            <th className={thCls}>{t("Joined")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((c) => {
            const st = statsFor(c);
            return (
              <tr key={c.id} className="hover:bg-secondary/30">
                <td className={tdCls + " font-semibold text-deep"}>{c.name}</td>
                <td className={tdCls}>{c.mobile}</td>
                <td className={tdCls}>{c.email}</td>
                <td className={tdCls + " text-xs text-muted-foreground"}>
                  {st.hb.length} {t("stays")} · {st.fo.length} {t("orders")} · {st.tb.length} {t("tours")}
                </td>
                <td className={tdCls + " font-semibold text-primary"}>{inr(st.total)}</td>
                <td className={tdCls + " text-xs"}>{fmtDate(c.createdAt, lang)}</td>
                <td className={tdCls}>
                  <div className="flex gap-1.5">
                    <Btn size="sm" variant="soft" onClick={() => setView(c)}>
                      <Icon name="eye" size={14} /> {t("History")}
                    </Btn>
                    <Btn size="sm" variant="ghost" onClick={() => del(c)}>
                      <Icon name="trash" size={14} className="text-destructive" />
                    </Btn>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>

      <Modal open={!!view} onClose={() => setView(null)} title={view?.name ?? ""} wide>
        {view && (() => {
          const st = statsFor(view);
          return (
            <div className="space-y-5">
              <dl className="divide-y">
                <Row label={t("Mobile number")}>{view.mobile}</Row>
                <Row label={t("Email")}>{view.email}</Row>
                <Row label={t("Total paid spend")}>{inr(st.total)}</Row>
              </dl>
              <div>
                <h3 className="mb-2 font-semibold text-deep">{t("Hotel Bookings")} ({st.hb.length})</h3>
                {st.hb.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t("No hotel bookings yet.")}</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {st.hb.map((b) => (
                      <li key={b.id} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2">
                        <span>{b.id} · {fmtDate(b.checkIn, lang)} → {fmtDate(b.checkOut, lang)}</span>
                        <span className="flex items-center gap-2 font-semibold">{inr(b.amount)} <StatusBadge status={b.status} /></span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h3 className="mb-2 font-semibold text-deep">{t("Food Orders")} ({st.fo.length})</h3>
                {st.fo.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t("No food orders yet.")}</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {st.fo.map((o) => (
                      <li key={o.id} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2">
                        <span>{o.id} · {o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</span>
                        <span className="flex items-center gap-2 font-semibold">{inr(o.amount)} <StatusBadge status={o.status} /></span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h3 className="mb-2 font-semibold text-deep">{t("Tour Bookings")} ({st.tb.length})</h3>
                {st.tb.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t("No tour bookings yet.")}</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {st.tb.map((b) => (
                      <li key={b.id} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2">
                        <span>{b.id} · {fmtDate(b.date, lang)} ({b.participants})</span>
                        <span className="flex items-center gap-2 font-semibold">{inr(b.amount)} <StatusBadge status={b.status} /></span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={t("Add Customer")}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <PersonFields value={editing} onChange={(p: Person) => setEditing({ ...editing, ...p })} errors={errors} />
            <div className="flex justify-end gap-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Customer")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
