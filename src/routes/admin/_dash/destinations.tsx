import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Badge, Btn, Field, Icon, ImageInput, ImagesInput, Img, Modal, Select, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, remove, upsert, useDb } from "@/lib/store";
import type { Destination } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/destinations")({
  head: () => noindex("Destination Management"),
  component: AdminDestinations,
});

const blankDest = (): Destination => ({
  id: "",
  name: { en: "", mr: "" },
  image: "img:pass",
  gallery: ["img:pass"],
  description: { en: "", mr: "" },
  location: { en: "", mr: "" },
  bestTime: { en: "", mr: "" },
  duration: { en: "", mr: "" },
  travel: { en: "", mr: "" },
  experiences: { en: "", mr: "" },
  featured: false,
});

function AdminDestinations() {
  const { t, tx } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Destination | null>(null);

  const list = db.destinations.filter((d) =>
    `${d.name.en} ${d.name.mr} ${d.location.en}`.toLowerCase().includes(q.trim().toLowerCase()),
  );

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.en.trim().length < 2) return toast.error(t("Enter destination name."));
    const item: Destination = {
      ...editing,
      id: editing.id || uid("D"),
      name: { en: editing.name.en.trim(), mr: (editing.name.mr || editing.name.en).trim() },
      description: { en: editing.description.en.trim(), mr: (editing.description.mr || editing.description.en).trim() },
      location: { en: editing.location.en.trim(), mr: (editing.location.mr || editing.location.en).trim() },
      bestTime: { en: editing.bestTime.en.trim(), mr: (editing.bestTime.mr || editing.bestTime.en).trim() },
      duration: { en: editing.duration.en.trim(), mr: (editing.duration.mr || editing.duration.en).trim() },
      travel: { en: editing.travel.en.trim(), mr: (editing.travel.mr || editing.travel.en).trim() },
      experiences: { en: editing.experiences.en.trim(), mr: (editing.experiences.mr || editing.experiences.en).trim() },
    };
    if (!upsert("destinations", item)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Destination saved"));
    setEditing(null);
  };

  const del = async (d: Destination) => {
    if (
      await confirmAsk({
        title: t("Delete destination?"),
        message: `${tx(d.name)} ${t("will be removed.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      remove("destinations", d.id);
      toast.info(t("Destination deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Destination Management")}
        subtitle={t("Edit tourist destinations, timings, travel tips and gallery photos.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blankDest())}>
            <Icon name="plus" size={16} /> {t("Add Destination")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search destinations…")} />

      <TableWrap empty={list.length === 0} emptyTitle={t("No destinations found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Destination")}</th>
            <th className={thCls}>{t("Best time to visit")}</th>
            <th className={thCls}>{t("Duration")}</th>
            <th className={thCls}>{t("Featured")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((d) => (
            <tr key={d.id} className="hover:bg-secondary/30">
              <td className={tdCls}>
                <div className="flex items-center gap-3">
                  <Img src={d.image} alt={tx(d.name)} className="h-11 w-14 shrink-0 rounded-xl" />
                  <div className="min-w-0">
                    <p className="font-semibold text-deep">{tx(d.name)}</p>
                    <p className="max-w-xs truncate text-xs text-muted-foreground">{tx(d.location)}</p>
                  </div>
                </div>
              </td>
              <td className={tdCls + " text-xs"}>{tx(d.bestTime)}</td>
              <td className={tdCls + " text-xs"}>{tx(d.duration)}</td>
              <td className={tdCls}>
                <button type="button" onClick={() => patch("destinations", d.id, { featured: !d.featured })}>
                  <Badge className={d.featured ? "bg-gold text-night" : "bg-secondary text-muted-foreground"}>
                    {d.featured ? t("Popular") : t("Standard")}
                  </Badge>
                </button>
              </td>
              <td className={tdCls}>
                <div className="flex gap-1.5">
                  <Btn size="sm" variant="soft" onClick={() => setEditing({ ...d })}>
                    <Icon name="edit" size={14} /> {t("Edit")}
                  </Btn>
                  <Btn size="sm" variant="ghost" onClick={() => del(d)}>
                    <Icon name="trash" size={14} className="text-destructive" />
                  </Btn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("Edit Destination") : t("Add Destination")} wide>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <BiField label={t("Destination name")} value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} required />
            <BiField label={t("Location")} value={editing.location} onChange={(v) => setEditing({ ...editing, location: v })} />
            <BiField label={t("Description")} value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} multiline />
            <BiField label={t("Best time to visit")} value={editing.bestTime} onChange={(v) => setEditing({ ...editing, bestTime: v })} />
            <BiField label={t("Estimated visiting duration")} value={editing.duration} onChange={(v) => setEditing({ ...editing, duration: v })} />
            <BiField label={t("Travel information")} value={editing.travel} onChange={(v) => setEditing({ ...editing, travel: v })} multiline />
            <BiField label={t("Things to experience (one per line)")} value={editing.experiences} onChange={(v) => setEditing({ ...editing, experiences: v })} multiline />
            <Field label={t("Featured on Home")}>
              <Select value={editing.featured ? "1" : "0"} onChange={(e) => setEditing({ ...editing, featured: e.target.value === "1" })}>
                <option value="1">{t("Yes")}</option>
                <option value="0">{t("No")}</option>
              </Select>
            </Field>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Cover photo")}</span>
              <ImageInput value={editing.image} onChange={(image) => setEditing({ ...editing, image })} />
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Gallery photos")}</span>
              <ImagesInput value={editing.gallery} onChange={(gallery) => setEditing({ ...editing, gallery })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Destination")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
