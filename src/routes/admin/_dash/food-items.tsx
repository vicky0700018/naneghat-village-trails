import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImageInput, Img, Input, Modal, Select, Stars, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { FOOD_CATS, foodCatLabel } from "@/lib/catalog";
import { inr, uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, remove, upsert, useDb } from "@/lib/store";
import type { Food } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/food-items")({
  head: () => noindex("Food Management"),
  component: AdminFoodItems,
});

function AdminFoodItems() {
  const { t, tx } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [vendorFilter, setVendorFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [editing, setEditing] = useState<Food | null>(null);

  const blank = (): Food => ({
    id: "",
    vendorId: db.vendors[0]?.id ?? "",
    name: { en: "", mr: "" },
    category: "thali",
    description: { en: "", mr: "" },
    price: 120,
    image: "img:thali",
    available: true,
    rating: 4.5,
  });

  const list = db.foods
    .filter((f) => vendorFilter === "all" || f.vendorId === vendorFilter)
    .filter((f) => catFilter === "all" || f.category === catFilter)
    .filter((f) => (f.name.en + " " + f.name.mr).toLowerCase().includes(q.trim().toLowerCase()));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.vendorId || editing.name.en.trim().length < 2 || editing.price <= 0) {
      return toast.error(t("Select a vendor, dish name and valid price."));
    }
    const item: Food = {
      ...editing,
      id: editing.id || uid("F"),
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
        message: `${tx(f.name)} ${t("will be removed.")}`,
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
        title={t("Food Management")}
        subtitle={t("Add, edit, categorize and manage availability of traditional village food items.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blank())}>
            <Icon name="plus" size={16} /> {t("Add Food Item")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search food items…")}>
        <Select value={vendorFilter} onChange={(e) => setVendorFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All vendors")}</option>
          {db.vendors.map((v) => (
            <option key={v.id} value={v.id}>{tx(v.name)}</option>
          ))}
        </Select>
        <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All categories")}</option>
          {FOOD_CATS.map((c) => (
            <option key={c.id} value={c.id}>{t(c.label)}</option>
          ))}
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No food items found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Dish")}</th>
            <th className={thCls}>{t("Category")}</th>
            <th className={thCls}>{t("Vendor")}</th>
            <th className={thCls}>{t("Price")}</th>
            <th className={thCls}>{t("Rating")}</th>
            <th className={thCls}>{t("Availability")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((f) => {
            const vendor = db.vendors.find((v) => v.id === f.vendorId);
            return (
              <tr key={f.id} className="hover:bg-secondary/30">
                <td className={tdCls}>
                  <div className="flex items-center gap-3">
                    <Img src={f.image} alt={tx(f.name)} className="h-11 w-14 shrink-0 rounded-xl" />
                    <span className="font-semibold text-deep">{tx(f.name)}</span>
                  </div>
                </td>
                <td className={tdCls}>{t(foodCatLabel(f.category))}</td>
                <td className={tdCls}>{tx(vendor?.name) || "—"}</td>
                <td className={tdCls + " font-semibold text-primary"}>{inr(f.price)}</td>
                <td className={tdCls}><Stars value={f.rating} size={13} /></td>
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
            );
          })}
        </tbody>
      </TableWrap>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("Edit Food Item") : t("Add Food Item")} wide>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t("Vendor")} required>
                <Select value={editing.vendorId} onChange={(e) => setEditing({ ...editing, vendorId: e.target.value })}>
                  {db.vendors.map((v) => (
                    <option key={v.id} value={v.id}>{tx(v.name)}</option>
                  ))}
                </Select>
              </Field>
              <Field label={t("Category")} required>
                <Select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {FOOD_CATS.map((c) => (
                    <option key={c.id} value={c.id}>{t(c.label)}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <BiField label={t("Food item name")} value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} required />
            <BiField label={t("Description")} value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} multiline />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("Price (₹)")} required>
                <Input type="number" min={1} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) || 0 })} />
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
              <span className="mb-1.5 block text-sm font-semibold">{t("Food image")}</span>
              <ImageInput value={editing.image} onChange={(imgVal) => setEditing({ ...editing, image: imgVal })} />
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
