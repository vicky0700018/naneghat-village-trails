import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImageInput, Input, confirmAsk, toast } from "@/components/kit";
import { BiField, CardBox, PageHead } from "@/components/dash/DashUi";
import { HOME_SECTIONS } from "@/lib/catalog";
import { fmtDate } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { mutate, remove, useDb } from "@/lib/store";
import type { Settings } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/_dash/website-settings")({
  head: () => noindex("Website Content Management"),
  component: AdminWebsiteSettings,
});

function AdminWebsiteSettings() {
  const { t, lang } = useT();
  const db = useDb();
  const [form, setForm] = useState<Settings>(db.settings);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mutate((d) => ({ ...d, settings: form }))) {
      return toast.error(t("Could not save. Browser storage is full."));
    }
    toast.success(t("Website content saved"));
  };

  return (
    <div className="space-y-6">
      <PageHead
        title={t("Website Content Management")}
        subtitle={t("Update hero title, subtitle, announcement banner, homepage sections, contact details and footer.")}
      />

      <form onSubmit={save} className="space-y-6">
        <CardBox title={t("Hero Banner")}>
          <div className="space-y-4">
            <BiField label={t("Hero headline")} value={form.heroTitle} onChange={(heroTitle) => setForm({ ...form, heroTitle })} required />
            <BiField label={t("Hero subtitle")} value={form.heroSubtitle} onChange={(heroSubtitle) => setForm({ ...form, heroSubtitle })} multiline />
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Hero banner image")}</span>
              <ImageInput value={form.heroImage} onChange={(heroImage) => setForm({ ...form, heroImage })} />
            </div>
          </div>
        </CardBox>

        <CardBox title={t("Announcement Banner")}>
          <div className="space-y-4">
            <label className="flex items-center gap-2.5 text-sm font-semibold">
              <input
                type="checkbox"
                className="h-4 w-4 accent-(--forest)"
                checked={form.bannerEnabled}
                onChange={(e) => setForm({ ...form, bannerEnabled: e.target.checked })}
              />
              {t("Show top announcement banner on public pages")}
            </label>
            <BiField label={t("Banner message")} value={form.banner} onChange={(banner) => setForm({ ...form, banner })} />
          </div>
        </CardBox>

        <CardBox title={t("About Us & Footer Content")}>
          <div className="space-y-4">
            <BiField label={t("About title")} value={form.aboutTitle} onChange={(aboutTitle) => setForm({ ...form, aboutTitle })} />
            <BiField label={t("About description")} value={form.aboutText} onChange={(aboutText) => setForm({ ...form, aboutText })} multiline />
            <BiField label={t("Footer introduction")} value={form.footerText} onChange={(footerText) => setForm({ ...form, footerText })} multiline />
          </div>
        </CardBox>

        <CardBox title={t("Contact Information & Social Links")}>
          <div className="space-y-4">
            <BiField label={t("Address")} value={form.address} onChange={(address) => setForm({ ...form, address })} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label={t("Phone")}>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
              <Field label={t("Email")}>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field label={t("WhatsApp number (with country code)")}>
                <Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
              </Field>
              <Field label={t("Instagram URL")}>
                <Input value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
              </Field>
              <Field label={t("Facebook URL")}>
                <Input value={form.facebook} onChange={(e) => setForm({ ...form, facebook: e.target.value })} />
              </Field>
              <Field label={t("Google Maps URL")}>
                <Input value={form.mapUrl} onChange={(e) => setForm({ ...form, mapUrl: e.target.value })} />
              </Field>
            </div>
          </div>
        </CardBox>

        <CardBox title={t("Homepage Sections")} subtitle={t("Toggle which sections appear on the public homepage.")}>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {HOME_SECTIONS.map((s) => {
              const on = form.sections[s.id] !== false;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setForm({ ...form, sections: { ...form.sections, [s.id]: !on } })}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition",
                    on ? "border-primary/40 bg-primary/8 text-deep" : "bg-secondary/50 text-muted-foreground",
                  )}
                >
                  <span>{t(s.label)}</span>
                  <Icon name={on ? "check" : "x"} size={15} className={on ? "text-success" : "text-muted-foreground"} />
                </button>
              );
            })}
          </div>
        </CardBox>

        <div className="flex justify-end">
          <Btn type="submit" variant="gold" size="lg">{t("Save Website Content")}</Btn>
        </div>
      </form>

      <CardBox title={`${t("Contact Messages")} (${db.messages.length})`} subtitle={t("Inquiries submitted through the Contact Us page.")}>
        {db.messages.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{t("No contact messages yet.")}</p>
        ) : (
          <div className="divide-y">
            {db.messages.map((m) => (
              <div key={m.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-start">
                <div>
                  <p className="font-semibold text-deep">{m.subject}</p>
                  <p className="text-xs text-muted-foreground">{m.name} · {m.mobile} · {m.email} · {fmtDate(m.createdAt, lang)}</p>
                  <p className="mt-1.5 text-sm text-foreground/90">{m.message}</p>
                </div>
                <Btn
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    if (await confirmAsk({ title: t("Delete message?"), message: m.subject, confirmLabel: t("Delete"), danger: true })) {
                      remove("messages", m.id);
                      toast.info(t("Message deleted"));
                    }
                  }}
                >
                  <Icon name="trash" size={14} className="text-destructive" />
                </Btn>
              </div>
            ))}
          </div>
        )}
      </CardBox>
    </div>
  );
}
