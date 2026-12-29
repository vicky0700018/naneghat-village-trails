import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImagesInput, Img, Input, Modal, Select, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { addDays, inr, todayIso, uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, remove, upsert, useDb } from "@/lib/store";
import type { TourPackage } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/tour-packages")({
  head: () => noindex("Tour Package Management"),
  component: AdminTourPackages,
});

const blankPkg = (): TourPackage => ({
  id: "",
  name: { en: "", mr: "" },
  description: { en: "", mr: "" },
  images: ["img:trek"],
  duration: { en: "1 day", mr: "१ दिवस" },
  difficulty: "moderate",
  price: 999,
  maxGroup: 20,
  activities: { en: "", mr: "" },
  meetingPoint: { en: "", mr: "" },
  dates: [addDays(todayIso(), 7), addDays(todayIso(), 14)],
  active: true,
});

function AdminTourPackages() {
  const { t, tx } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [editing, setEditing] = useState<TourPackage | null>(null);
  const [newDate, setNewDate] = useState("");

  const list = db.packages
    .filter((p) => levelFilter === "all" || p.difficulty === levelFilter)
    .filter((p) => (p.name.en + " " + p.name.mr).toLowerCase().includes(q.trim().toLowerCase()));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.en.trim().length < 2 || editing.price <= 0) {
      return toast.error(t("Enter package name and price above 0."));
    }
    const item: TourPackage = {
      ...editing,
      id: editing.id || uid("P"),
      name: { en: editing.name.en.trim(), mr: (editing.name.mr || editing.name.en).trim() },
      description: { en: editing.description.en.trim(), mr: (editing.description.mr || editing.description.en).trim() },
      duration: { en: editing.duration.en.trim(), mr: (editing.duration.mr || editing.duration.en).trim() },
      activities: { en: editing.activities.en.trim(), mr: (editing.activities.mr || editing.activities.en).trim() },
      meetingPoint: { en: editing.meetingPoint.en.trim(), mr: (editing.meetingPoint.mr || editing.meetingPoint.en).trim() },
      dates: [...new Set(editing.dates)].sort(),
    };
    if (!upsert("packages", item)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Tour package saved"));
    setEditing(null);
  };

  const del = async (p: TourPackage) => {
    if (
      await confirmAsk({
        title: t("Delete tour package?"),
        message: `${tx(p.name)} ${t("will be removed.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      remove("packages", p.id);
      toast.info(t("Tour package deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Tour Package Management")}
        subtitle={t("Create and edit trekking and village tour packages, pricing, group limits and dates.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blankPkg())}>
            <Icon name="plus" size={16} /> {t("Add Package")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search packages…")}>
        <Select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All levels")}</option>
          <option value="easy">{t("Easy")}</option>
          <option value="moderate">{t("Moderate")}</option>
          <option value="hard">{t("Hard")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No tour packages found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Package")}</th>
            <th className={thCls}>{t("Difficulty")}</th>
            <th className={thCls}>{t("Duration")}</th>
            <th className={thCls}>{t("Price / person")}</th>
            <th className={thCls}>{t("Max group")}</th>
            <th className={thCls}>{t("Dates")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id} className="hover:bg-secondary/30">
              <td className={tdCls}>
                <div className="flex items-center gap-3">
                  <Img src={p.images[0]} alt={tx(p.name)} className="h-11 w-14 shrink-0 rounded-xl" />
                  <span className="font-semibold text-deep">{tx(p.name)}</span>
                </div>
              </td>
              <td className={tdCls}><StatusBadge status={p.difficulty} /></td>
              <td className={tdCls}>{tx(p.duration)}</td>
              <td className={tdCls + " font-semibold text-primary"}>{inr(p.price)}</td>
              <td className={tdCls}>{p.maxGroup}</td>
              <td className={tdCls}>{p.dates.length}</td>
              <td className={tdCls}>
                <button type="button" onClick={() => patch("packages", p.id, { active: !p.active })}>
                  <StatusBadge status={p.active ? "active" : "inactive"} />
                </button>
              </td>
              <td className={tdCls}>
                <div className="flex gap-1.5">
                  <Btn size="sm" variant="soft" onClick={() => setEditing({ ...p })}>
                    <Icon name="edit" size={14} /> {t("Edit")}
                  </Btn>
                  <Btn size="sm" variant="ghost" onClick={() => del(p)}>
                    <Icon name="trash" size={14} className="text-destructive" />
                  </Btn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("Edit Package") : t("Add Package")} wide>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <BiField label={t("Package name")} value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} required />
            <BiField label={t("Description")} value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} multiline />
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label={t("Difficulty level")}>
                <Select value={editing.difficulty} onChange={(e) => setEditing({ ...editing, difficulty: e.target.value as TourPackage["difficulty"] })}>
                  <option value="easy">{t("Easy")}</option>
                  <option value="moderate">{t("Moderate")}</option>
                  <option value="hard">{t("Hard")}</option>
                </Select>
              </Field>
              <Field label={t("Price per person (₹)")} required>
                <Input type="number" min={1} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) || 0 })} />
              </Field>
              <Field label={t("Maximum group size")} required>
                <Input type="number" min={1} value={editing.maxGroup} onChange={(e) => setEditing({ ...editing, maxGroup: Number(e.target.value) || 1 })} />
              </Field>
              <Field label={t("Status")}>
                <Select value={editing.active ? "1" : "0"} onChange={(e) => setEditing({ ...editing, active: e.target.value === "1" })}>
                  <option value="1">{t("Active")}</option>
                  <option value="0">{t("Inactive")}</option>
                </Select>
              </Field>
            </div>
            <BiField label={t("Duration")} value={editing.duration} onChange={(v) => setEditing({ ...editing, duration: v })} />
            <BiField label={t("Meeting point")} value={editing.meetingPoint} onChange={(v) => setEditing({ ...editing, meetingPoint: v })} />
            <BiField label={t("Included activities (one per line)")} value={editing.activities} onChange={(v) => setEditing({ ...editing, activities: v })} multiline />
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Available dates")}</span>
              <div className="flex flex-wrap gap-2">
                {editing.dates.map((d) => (
                  <span key={d} className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    {d}
                    <button type="button" onClick={() => setEditing({ ...editing, dates: editing.dates.filter((x) => x !== d) })} aria-label={t("Remove date")}>
                      <Icon name="x" size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-auto" />
                <Btn
                  variant="soft"
                  size="sm"
                  onClick={() => {
                    if (!newDate || editing.dates.includes(newDate)) return;
                    setEditing({ ...editing, dates: [...editing.dates, newDate].sort() });
                    setNewDate("");
                  }}
                >
                  {t("Add date")}
                </Btn>
              </div>
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Package images")}</span>
              <ImagesInput value={editing.images} onChange={(imgs) => setEditing({ ...editing, images: imgs })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Package")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
