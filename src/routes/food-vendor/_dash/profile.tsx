import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Empty, Field, ImageInput, Input, Select, StatusBadge, toast } from "@/components/kit";
import { BiField, CardBox, PageHead } from "@/components/dash/DashUi";
import { FOOD_CATS } from "@/lib/catalog";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { upsert, useDb, useSession } from "@/lib/store";
import type { Vendor } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/food-vendor/_dash/profile")({
  head: () => noindex("Vendor Profile"),
  component: FoodVendorProfile,
});

function FoodVendorProfile() {
  const { t } = useT();
  const db = useDb();
  const session = useSession();
  const vid = session?.entityId || "v1";
  const found = db.vendors.find((v) => v.id === vid);
  const [form, setForm] = useState<Vendor | null>(found ? { ...found } : null);

  if (!form) return <Empty icon="user" title={t("Vendor profile not found")} />;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.en.trim().length < 2 || form.ownerName.trim().length < 2) {
      return toast.error(t("Enter business name and owner name."));
    }
    const next: Vendor = {
      ...form,
      name: { en: form.name.en.trim(), mr: (form.name.mr || form.name.en).trim() },
      address: { en: form.address.en.trim(), mr: (form.address.mr || form.address.en).trim() },
      description: { en: form.description.en.trim(), mr: (form.description.mr || form.description.en).trim() },
    };
    if (!upsert("vendors", next)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Vendor profile updated"));
  };

  return (
    <div className="space-y-6">
      <PageHead
        title={t("Vendor Profile")}
        subtitle={t("Update your kitchen details, contact info, categories and photo.")}
        action={<StatusBadge status={form.status} />}
      />

      <form onSubmit={save} className="space-y-6">
        <CardBox title={t("Business Information")}>
          <div className="space-y-4">
            <BiField label={t("Business name")} value={form.name} onChange={(name) => setForm({ ...form, name })} required />
            <BiField label={t("Address")} value={form.address} onChange={(address) => setForm({ ...form, address })} />
            <BiField label={t("Description")} value={form.description} onChange={(description) => setForm({ ...form, description })} multiline />
          </div>
        </CardBox>

        <CardBox title={t("Contact & Availability")}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label={t("Owner name")} required>
              <Input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
            </Field>
            <Field label={t("Mobile number")}>
              <Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            </Field>
            <Field label={t("Email")}>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label={t("Open for orders")}>
              <Select value={form.active ? "1" : "0"} onChange={(e) => setForm({ ...form, active: e.target.value === "1" })}>
                <option value="1">{t("Active")}</option>
                <option value="0">{t("Inactive")}</option>
              </Select>
            </Field>
          </div>
        </CardBox>

        <CardBox title={t("Food categories")}>
          <div className="flex flex-wrap gap-2">
            {FOOD_CATS.map((c) => {
              const on = form.categories.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      categories: on ? form.categories.filter((x) => x !== c.id) : [...form.categories, c.id],
                    })
                  }
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-sm font-semibold transition",
                    on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50",
                  )}
                >
                  {on && "✓ "}{t(c.label)}
                </button>
              );
            })}
          </div>
        </CardBox>

        <CardBox title={t("Vendor Photo")}>
          <ImageInput value={form.image} onChange={(image) => setForm({ ...form, image })} />
        </CardBox>

        <div className="flex justify-end">
          <Btn type="submit" variant="gold" size="lg">{t("Save Profile")}</Btn>
        </div>
      </form>
    </div>
  );
}
