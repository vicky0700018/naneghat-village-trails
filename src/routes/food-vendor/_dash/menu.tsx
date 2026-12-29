import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImageInput, Img, Input, Modal, Select, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { FOOD_CATS, foodCatLabel } from "@/lib/catalog";
import { inr, uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, remove, upsert, useDb, useSession } from "@/lib/store";
import type { Food } from "@/lib/types";

export const Route = createFileRoute("/food-vendor/_dash/menu")({
  head: () => noindex("Food Menu Management"),
  component: FoodVendorMenu,
});

function FoodVendorMenu() {
  const { t, tx } = useT();
  const db = useDb();
  const session = useSession();
  const vid = session?.entityId || "v1";
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Food | null>(null);

  const list = db.foods
    .filter((f) => f.vendorId === vid)
    .filter((f) => `${f.name.en} ${f.name.mr}`.toLowerCase().includes(q.trim().toLowerCase()));

  const blank = (): Food => ({
    id: "",
    vendorId: vid,
    name: { en: "", mr: "" },
    category: "thali",
    description: { en: "", mr: "" },
    price: 120,
    image: "img:thali",
    available: true,
    rating: 4.5,
  });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.en.trim().length < 2 || editing.price <= 0) {
      return toast.error(t("Enter dish name and price above 0."));
    }
    const item: Food = {
      ...editing,
      id: editing.id || uid("F"),
      vendorId: vid,
      name: { en: editing.name.en.trim(), mr: (editing.name.mr || editing.name.en).trim() },
      description: { en: editing.description.en.trim(), mr: (editing.description.mr || editing.description.en).trim() },
    };
    if (!upsert("foods", item)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Food item saved"));
    setEditing(null);
  };

  const del = async (f: Food) => {
    if (
      await confirmAsk({
        title: t("Delete food item?"),
        message: `${tx(f.name)} ${t("will be removed from your menu.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      remove("foods", f.id);
      toast.info(t("Food item deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Food Menu Management")}
        subtitle={t("Add new dishes, edit prices, upload photos and toggle daily availability.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blank())}>
            <Icon name="plus" size={16} /> {t("Add Food Item")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search your menu…")} />

      <TableWrap empty={list.length === 0} emptyTitle={t("No menu items yet")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Dish")}</th>
            <th className={thCls}>{t("Category")}</th>
            <th className={thCls}>{t("Price")}</th>
            <th className={thCls}>{t("Availability")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((f) => (
            <tr key={f.id} className="hover:bg-secondary/30">
              <td className={tdCls}>
                <div className="flex items-center gap-3">
                  <Img src={f.image} alt={tx(f.name)} className="h-11 w-14 shrink-0 rounded-xl" />
                  <div className="min-w-0">
                    <p className="font-semibold text-deep">{tx(f.name)}</p>
                    <p className="max-w-xs truncate text-xs text-muted-foreground">{tx(f.description)}</p>
                  </div>
                </div>
              </td>
              <td className={tdCls}>{t(foodCatLabel(f.category))}</td>
              <td className={tdCls + " font-semibold text-primary"}>{inr(f.price)}</td>
              <td className={tdCls}>
                <button type="button" onClick={() => patch("foods", f.id, { available: !f.available })}>
                  <StatusBadge status={f.available ? "available" : "unavailable"} />
                </button>
              </td>
              <td className={tdCls}>
                <div className="flex gap-1.5">
                  <Btn size="sm" variant="soft" onClick={() => setEditing({ ...f })}>
                    <Icon name="edit" size={14} /> {t("Edit")}
                  </Btn>
                  <Btn size="sm" variant="ghost" onClick={() => del(f)}>
                    <Icon name="trash" size={14} className="text-destructive" />
                  </Btn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("Edit Food Item") : t("Add Food Item")} wide>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <BiField label={t("Food item name")} value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} required />
            <BiField label={t("Description")} value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} multiline />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("Category")}>
                <Select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {FOOD_CATS.map((c) => (
                    <option key={c.id} value={c.id}>{t(c.label)}</option>
                  ))}
                </Select>
              </Field>
              <Field label={t("Price (₹)")} required>
                <Input type="number" min={1} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) || 0 })} />
              </Field>
              <Field label={t("Availability")}>
                <Select value={editing.available ? "1" : "0"} onChange={(e) => setEditing({ ...editing, available: e.target.value === "1" })}>
                  <option value="1">{t("Available")}</option>
                  <option value="0">{t("Unavailable")}</option>
                </Select>
              </Field>
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Food image")}</span>
              <ImageInput value={editing.image} onChange={(image) => setEditing({ ...editing, image })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Food Item")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
