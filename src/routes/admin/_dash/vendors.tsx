import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImageInput, Img, Input, Modal, Select, Stars, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { FOOD_CATS } from "@/lib/catalog";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { mutate, patch, upsert, useDb } from "@/lib/store";
import type { ApprovalStatus, Vendor } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/_dash/vendors")({
  head: () => noindex("Food Vendor Management"),
  component: AdminVendors,
});

const blankVendor = (): Vendor => ({
  id: "",
  name: { en: "", mr: "" },
  ownerName: "",
  mobile: "",
  email: "",
  address: { en: "", mr: "" },
  categories: ["thali", "pithla"],
  description: { en: "", mr: "" },
  image: "img:thali",
  rating: 4.5,
  status: "approved",
  active: true,
  createdAt: new Date().toISOString(),
});

function AdminVendors() {
  const { t, tx } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<Vendor | null>(null);

  const list = db.vendors
    .filter((v) => statusFilter === "all" || v.status === statusFilter)
    .filter((v) => (v.name.en + " " + v.name.mr + " " + v.ownerName).toLowerCase().includes(q.trim().toLowerCase()));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.en.trim().length < 2 || editing.ownerName.trim().length < 2) {
      return toast.error(t("Enter vendor name and owner name."));
    }
    const item: Vendor = {
      ...editing,
      id: editing.id || uid("V"),
      name: { en: editing.name.en.trim(), mr: (editing.name.mr || editing.name.en).trim() },
      address: { en: editing.address.en.trim(), mr: (editing.address.mr || editing.address.en).trim() },
      description: { en: editing.description.en.trim(), mr: (editing.description.mr || editing.description.en).trim() },
    };
    if (!upsert("vendors", item)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Vendor saved"));
    setEditing(null);
  };

  const del = async (v: Vendor) => {
    if (
      await confirmAsk({
        title: t("Delete vendor?"),
        message: `${tx(v.name)} ${t("and their food items will be removed.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      mutate((d) => ({
        ...d,
        vendors: d.vendors.filter((x) => x.id !== v.id),
        foods: d.foods.filter((f) => f.vendorId !== v.id),
      }));
      toast.info(t("Vendor deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Food Vendor Management")}
        subtitle={t("Approve vendor registrations, edit vendor profiles, and manage active status.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blankVendor())}>
            <Icon name="plus" size={16} /> {t("Add Vendor")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search vendors or owners…")}>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All statuses")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="approved">{t("Approved")}</option>
          <option value="rejected">{t("Rejected")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No vendors found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Vendor")}</th>
            <th className={thCls}>{t("Owner & Contact")}</th>
            <th className={thCls}>{t("Menu Items")}</th>
            <th className={thCls}>{t("Rating")}</th>
            <th className={thCls}>{t("Approval")}</th>
            <th className={thCls}>{t("Active")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((v) => {
            const count = db.foods.filter((f) => f.vendorId === v.id).length;
            return (
              <tr key={v.id} className="hover:bg-secondary/30">
                <td className={tdCls}>
                  <div className="flex items-center gap-3">
                    <Img src={v.image} alt={tx(v.name)} className="h-11 w-14 shrink-0 rounded-xl" />
                    <div className="min-w-0">
                      <p className="font-semibold text-deep">{tx(v.name)}</p>
                      <p className="max-w-xs truncate text-xs text-muted-foreground">{tx(v.address)}</p>
                    </div>
                  </div>
                </td>
                <td className={tdCls}>
                  <p className="font-medium text-deep">{v.ownerName}</p>
                  <p className="text-xs text-muted-foreground">{v.mobile}</p>
                </td>
                <td className={tdCls}>{count}</td>
                <td className={tdCls}><Stars value={v.rating} size={13} /></td>
                <td className={tdCls}><StatusBadge status={v.status} /></td>
                <td className={tdCls}>
                  <button type="button" onClick={() => patch("vendors", v.id, { active: !v.active })}>
                    <StatusBadge status={v.active ? "active" : "inactive"} />
                  </button>
                </td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1.5">
                    {v.status !== "approved" && (
                      <Btn size="sm" variant="primary" onClick={() => { patch("vendors", v.id, { status: "approved" }); toast.success(t("Vendor approved")); }}>
                        {t("Approve")}
                      </Btn>
                    )}
                    {v.status === "pending" && (
                      <Btn size="sm" variant="danger" onClick={() => { patch("vendors", v.id, { status: "rejected" }); toast.info(t("Vendor rejected")); }}>
                        {t("Reject")}
                      </Btn>
                    )}
                    <Btn size="sm" variant="soft" onClick={() => setEditing({ ...v })}>
                      <Icon name="edit" size={14} /> {t("Edit")}
                    </Btn>
                    <Btn size="sm" variant="ghost" onClick={() => del(v)}>
                      <Icon name="trash" size={14} className="text-destructive" />
                    </Btn>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("Edit Vendor") : t("Add Vendor")} wide>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <BiField label={t("Business name")} value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} required />
            <BiField label={t("Address")} value={editing.address} onChange={(v) => setEditing({ ...editing, address: v })} />
            <BiField label={t("Description")} value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} multiline />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("Owner name")} required>
                <Input value={editing.ownerName} onChange={(e) => setEditing({ ...editing, ownerName: e.target.value })} />
              </Field>
              <Field label={t("Mobile number")}>
                <Input value={editing.mobile} onChange={(e) => setEditing({ ...editing, mobile: e.target.value })} />
              </Field>
              <Field label={t("Email")}>
                <Input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t("Approval status")}>
                <Select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as ApprovalStatus })}>
                  <option value="approved">{t("Approved")}</option>
                  <option value="pending">{t("Pending")}</option>
                  <option value="rejected">{t("Rejected")}</option>
                </Select>
              </Field>
              <Field label={t("Status")}>
                <Select value={editing.active ? "1" : "0"} onChange={(e) => setEditing({ ...editing, active: e.target.value === "1" })}>
                  <option value="1">{t("Active")}</option>
                  <option value="0">{t("Inactive")}</option>
                </Select>
              </Field>
            </div>
            <div>
              <span className="mb-2 block text-sm font-semibold">{t("Food categories")}</span>
              <div className="flex flex-wrap gap-2">
                {FOOD_CATS.map((c) => {
                  const on = editing.categories.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          categories: on ? editing.categories.filter((x) => x !== c.id) : [...editing.categories, c.id],
                        })
                      }
                      className={cn("rounded-full border px-3 py-1 text-xs font-semibold", on ? "border-primary bg-primary text-primary-foreground" : "bg-card")}
                    >
                      {t(c.label)}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Photo")}</span>
              <ImageInput value={editing.image} onChange={(imgVal) => setEditing({ ...editing, image: imgVal })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Vendor")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
