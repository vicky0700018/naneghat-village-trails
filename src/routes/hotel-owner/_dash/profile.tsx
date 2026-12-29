import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Empty, Field, ImagesInput, Input, Select, StatusBadge, toast } from "@/components/kit";
import { BiField, CardBox, PageHead } from "@/components/dash/DashUi";
import { AMENITIES } from "@/lib/catalog";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { upsert, useDb, useSession } from "@/lib/store";
import type { Hotel } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hotel-owner/_dash/profile")({
  head: () => noindex("Hotel Profile"),
  component: HotelOwnerProfile,
});

function HotelOwnerProfile() {
  const { t } = useT();
  const db = useDb();
  const session = useSession();
  const hid = session?.entityId || "h1";
  const found = db.hotels.find((h) => h.id === hid);
  const [form, setForm] = useState<Hotel | null>(found ? { ...found } : null);

  if (!form) return <Empty icon="home" title={t("Hotel profile not found")} />;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.en.trim().length < 2 || form.ownerName.trim().length < 2) {
      return toast.error(t("Enter hotel name and owner name."));
    }
    const next: Hotel = {
      ...form,
      name: { en: form.name.en.trim(), mr: (form.name.mr || form.name.en).trim() },
      location: { en: form.location.en.trim(), mr: (form.location.mr || form.location.en).trim() },
      description: { en: form.description.en.trim(), mr: (form.description.mr || form.description.en).trim() },
    };
    if (!upsert("hotels", next)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Hotel profile updated"));
  };

  return (
    <div className="space-y-6">
      <PageHead
        title={t("Hotel Profile")}
        subtitle={t("Update your hotel details, contact info, amenities and photographs.")}
        action={<StatusBadge status={form.status} />}
      />

      <form onSubmit={save} className="space-y-6">
        <CardBox title={t("Basic Information")}>
          <div className="space-y-4">
            <BiField label={t("Hotel name")} value={form.name} onChange={(name) => setForm({ ...form, name })} required />
            <BiField label={t("Location")} value={form.location} onChange={(location) => setForm({ ...form, location })} />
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
            <Field label={t("Accepting bookings")}>
              <Select value={form.available ? "1" : "0"} onChange={(e) => setForm({ ...form, available: e.target.value === "1" })}>
                <option value="1">{t("Available")}</option>
                <option value="0">{t("Unavailable")}</option>
              </Select>
            </Field>
          </div>
        </CardBox>

        <CardBox title={t("Amenities")}>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => {
              const on = form.amenities.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      amenities: on ? form.amenities.filter((x) => x !== a) : [...form.amenities, a],
                    })
                  }
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-sm font-semibold transition",
                    on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50",
                  )}
                >
                  {on && "✓ "}{t(a)}
                </button>
              );
            })}
          </div>
        </CardBox>

        <CardBox title={t("Hotel photographs")}>
          <ImagesInput value={form.images} onChange={(images) => setForm({ ...form, images })} />
        </CardBox>

        <div className="flex justify-end">
          <Btn type="submit" variant="gold" size="lg">{t("Save Profile")}</Btn>
        </div>
      </form>
    </div>
  );
}
