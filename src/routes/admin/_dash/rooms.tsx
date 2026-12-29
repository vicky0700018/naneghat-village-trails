import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImageInput, Img, Input, Modal, Select, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { inr, uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, remove, upsert, useDb } from "@/lib/store";
import type { Room } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/rooms")({
  head: () => noindex("Room Management"),
  component: AdminRooms,
});

function AdminRooms() {
  const { t, tx } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [hotelFilter, setHotelFilter] = useState("all");
  const [editing, setEditing] = useState<Room | null>(null);

  const blank = (): Room => ({
    id: "",
    hotelId: db.hotels[0]?.id ?? "",
    name: { en: "", mr: "" },
    price: 1800,
    capacity: 2,
    total: 2,
    available: true,
    image: "img:room1",
  });

  const list = db.rooms
    .filter((r) => hotelFilter === "all" || r.hotelId === hotelFilter)
    .filter((r) => (r.name.en + " " + r.name.mr).toLowerCase().includes(q.trim().toLowerCase()));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.hotelId || editing.name.en.trim().length < 2 || editing.price <= 0) {
      return toast.error(t("Select a hotel, room name and valid price."));
    }
    const item: Room = {
      ...editing,
      id: editing.id || uid("R"),
      name: { en: editing.name.en.trim(), mr: (editing.name.mr || editing.name.en).trim() },
    };
    if (!upsert("rooms", item)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Room saved"));
    setEditing(null);
  };

  const del = async (r: Room) => {
    if (
      await confirmAsk({
        title: t("Delete room?"),
        message: `${tx(r.name)} ${t("will be removed.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      remove("rooms", r.id);
      toast.info(t("Room deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Room Management")}
        subtitle={t("Manage room categories, pricing, capacity and availability across all hotels.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blank())}>
            <Icon name="plus" size={16} /> {t("Add Room")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search room types…")}>
        <Select value={hotelFilter} onChange={(e) => setHotelFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All hotels")}</option>
          {db.hotels.map((h) => (
            <option key={h.id} value={h.id}>{tx(h.name)}</option>
          ))}
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No rooms found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Room")}</th>
            <th className={thCls}>{t("Hotel")}</th>
            <th className={thCls}>{t("Price / night")}</th>
            <th className={thCls}>{t("Capacity")}</th>
            <th className={thCls}>{t("Total rooms")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => {
            const hotel = db.hotels.find((h) => h.id === r.hotelId);
            return (
              <tr key={r.id} className="hover:bg-secondary/30">
                <td className={tdCls}>
                  <div className="flex items-center gap-3">
                    <Img src={r.image} alt={tx(r.name)} className="h-11 w-14 shrink-0 rounded-xl" />
                    <span className="font-semibold text-deep">{tx(r.name)}</span>
                  </div>
                </td>
                <td className={tdCls}>{tx(hotel?.name) || "—"}</td>
                <td className={tdCls + " font-semibold text-primary"}>{inr(r.price)}</td>
                <td className={tdCls}>{r.capacity} {t("guests")}</td>
                <td className={tdCls}>{r.total}</td>
                <td className={tdCls}>
                  <button type="button" onClick={() => patch("rooms", r.id, { available: !r.available })}>
                    <StatusBadge status={r.available ? "available" : "unavailable"} />
                  </button>
                </td>
                <td className={tdCls}>
                  <div className="flex gap-1.5">
                    <Btn size="sm" variant="soft" onClick={() => setEditing({ ...r })}>
                      <Icon name="edit" size={14} /> {t("Edit")}
                    </Btn>
                    <Btn size="sm" variant="ghost" onClick={() => del(r)}>
                      <Icon name="trash" size={14} className="text-destructive" />
                    </Btn>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("Edit Room") : t("Add Room")}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <Field label={t("Hotel")} required>
              <Select value={editing.hotelId} onChange={(e) => setEditing({ ...editing, hotelId: e.target.value })}>
                {db.hotels.map((h) => (
                  <option key={h.id} value={h.id}>{tx(h.name)}</option>
                ))}
              </Select>
            </Field>
            <BiField label={t("Room type")} value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} required />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("Price per night (₹)")} required>
                <Input type="number" min={1} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) || 0 })} />
              </Field>
              <Field label={t("Capacity")} required>
                <Input type="number" min={1} value={editing.capacity} onChange={(e) => setEditing({ ...editing, capacity: Number(e.target.value) || 1 })} />
              </Field>
              <Field label={t("No. of rooms")} required>
                <Input type="number" min={1} value={editing.total} onChange={(e) => setEditing({ ...editing, total: Number(e.target.value) || 1 })} />
              </Field>
            </div>
            <Field label={t("Availability")}>
              <Select value={editing.available ? "1" : "0"} onChange={(e) => setEditing({ ...editing, available: e.target.value === "1" })}>
                <option value="1">{t("Available")}</option>
                <option value="0">{t("Unavailable")}</option>
              </Select>
            </Field>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Room photo")}</span>
              <ImageInput value={editing.image} onChange={(imgVal) => setEditing({ ...editing, image: imgVal })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Room")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
