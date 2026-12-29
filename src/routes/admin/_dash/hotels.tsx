import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImagesInput, Img, Input, Modal, Select, Stars, StatusBadge, Textarea, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { AMENITIES } from "@/lib/catalog";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { mutate, patch, upsert, useDb } from "@/lib/store";
import type { ApprovalStatus, Hotel } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/_dash/hotels")({
  head: () => noindex("Hotel Management"),
  component: AdminHotels,
});

const blankHotel = (): Hotel => ({
  id: "",
  name: { en: "", mr: "" },
  ownerName: "",
  mobile: "",
  email: "",
  location: { en: "", mr: "" },
  description: { en: "", mr: "" },
  amenities: ["Home-cooked meals", "Mountain view"],
  images: ["img:hotel1"],
  rating: 4.5,
  status: "approved",
  available: true,
  createdAt: new Date().toISOString(),
});

function AdminHotels() {
  const { t, tx } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<Hotel | null>(null);

  const list = db.hotels
    .filter((h) => statusFilter === "all" || h.status === statusFilter)
    .filter((h) =>
      (h.name.en + " " + h.name.mr + " " + h.ownerName + " " + h.location.en).toLowerCase().includes(q.trim().toLowerCase()),
    );

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.en.trim().length < 2 || editing.ownerName.trim().length < 2) {
      return toast.error(t("Enter hotel name and owner name."));
    }
    const item: Hotel = {
      ...editing,
      id: editing.id || uid("H"),
      name: { en: editing.name.en.trim(), mr: (editing.name.mr || editing.name.en).trim() },
      location: { en: editing.location.en.trim(), mr: (editing.location.mr || editing.location.en).trim() },
      description: { en: editing.description.en.trim(), mr: (editing.description.mr || editing.description.en).trim() },
      createdAt: editing.createdAt || new Date().toISOString(),
    };
    if (!upsert("hotels", item)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Hotel saved"));
    setEditing(null);
  };

  const setStatus = (h: Hotel, status: ApprovalStatus) => {
    patch("hotels", h.id, { status });
    toast.success(status === "approved" ? t("Hotel approved") : t("Hotel rejected"));
  };

  const del = async (h: Hotel) => {
    if (
      await confirmAsk({
        title: t("Delete hotel?"),
        message: `${tx(h.name)} ${t("and its rooms will be removed.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      mutate((d) => ({
        ...d,
        hotels: d.hotels.filter((x) => x.id !== h.id),
        rooms: d.rooms.filter((r) => r.hotelId !== h.id),
      }));
      toast.info(t("Hotel deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Hotel Management")}
        subtitle={t("Approve partner registrations, edit hotel details, and manage availability.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blankHotel())}>
            <Icon name="plus" size={16} /> {t("Add Hotel")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search hotels or owners…")}>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All statuses")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="approved">{t("Approved")}</option>
          <option value="rejected">{t("Rejected")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No hotels match your filter")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Hotel")}</th>
            <th className={thCls}>{t("Owner & Contact")}</th>
            <th className={thCls}>{t("Rooms")}</th>
            <th className={thCls}>{t("Rating")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Availability")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((h) => {
            const roomCount = db.rooms.filter((r) => r.hotelId === h.id).length;
            return (
              <tr key={h.id} className="hover:bg-secondary/30">
                <td className={tdCls}>
                  <div className="flex items-center gap-3">
                    <Img src={h.images[0]} alt={tx(h.name)} className="h-12 w-14 shrink-0 rounded-xl" />
                    <div className="min-w-0">
                      <p className="font-semibold text-deep">{tx(h.name)}</p>
                      <p className="max-w-xs truncate text-xs text-muted-foreground">{tx(h.location)}</p>
                    </div>
                  </div>
                </td>
                <td className={tdCls}>
                  <p className="font-medium text-deep">{h.ownerName}</p>
                  <p className="text-xs text-muted-foreground">{h.mobile} · {h.email}</p>
                </td>
                <td className={tdCls}>{roomCount}</td>
                <td className={tdCls}><Stars value={h.rating} size={13} /></td>
                <td className={tdCls}><StatusBadge status={h.status} /></td>
                <td className={tdCls}>
                  <button
                    type="button"
                    onClick={() => patch("hotels", h.id, { available: !h.available })}
                    className="cursor-pointer"
                    title={t("Toggle availability")}
                  >
                    <StatusBadge status={h.available ? "available" : "unavailable"} />
                  </button>
                </td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1.5">
                    {h.status !== "approved" && (
                      <Btn size="sm" variant="primary" onClick={() => setStatus(h, "approved")}>
                        {t("Approve")}
                      </Btn>
                    )}
                    {h.status === "pending" && (
                      <Btn size="sm" variant="danger" onClick={() => setStatus(h, "rejected")}>
                        {t("Reject")}
                      </Btn>
                    )}
                    <Btn size="sm" variant="soft" onClick={() => setEditing({ ...h })}>
                      <Icon name="edit" size={14} /> {t("Edit")}
                    </Btn>
                    <Btn size="sm" variant="ghost" onClick={() => del(h)} aria-label={t("Delete")}>
                      <Icon name="trash" size={14} className="text-destructive" />
                    </Btn>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? t("Edit Hotel") : t("Add Hotel")}
        wide
      >
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <BiField label={t("Hotel name")} value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} required />
            <BiField label={t("Location")} value={editing.location} onChange={(v) => setEditing({ ...editing, location: v })} />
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
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("Approval status")}>
                <Select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as ApprovalStatus })}>
                  <option value="approved">{t("Approved")}</option>
                  <option value="pending">{t("Pending")}</option>
                  <option value="rejected">{t("Rejected")}</option>
                </Select>
              </Field>
              <Field label={t("Rating (0-5)")}>
                <Input type="number" step="0.1" min={0} max={5} value={editing.rating} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) || 0 })} />
              </Field>
              <Field label={t("Availability")}>
                <Select value={editing.available ? "1" : "0"} onChange={(e) => setEditing({ ...editing, available: e.target.value === "1" })}>
                  <option value="1">{t("Available")}</option>
                  <option value="0">{t("Unavailable")}</option>
                </Select>
              </Field>
            </div>
            <div>
              <span className="mb-2 block text-sm font-semibold">{t("Amenities")}</span>
              <div className="flex flex-wrap gap-2">
                {AMENITIES.map((a) => {
                  const on = editing.amenities.includes(a);
                  return (
                    <button
                      key={a}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          amenities: on ? editing.amenities.filter((x) => x !== a) : [...editing.amenities, a],
                        })
                      }
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition",
                        on ? "border-primary bg-primary text-primary-foreground" : "bg-card",
                      )}
                    >
                      {t(a)}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <span className="mb-2 block text-sm font-semibold">{t("Hotel photographs")}</span>
              <ImagesInput value={editing.images} onChange={(imgs) => setEditing({ ...editing, images: imgs })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Hotel")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
