import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Empty, Field, Icon, Input, Select, Stars, Textarea, toast, type Errors } from "@/components/kit";
import { PageHero, ReviewCard, Section } from "@/components/site/blocks";
import { Panel } from "@/components/site/booking";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { upsert, useDb } from "@/lib/store";

export const Route = createFileRoute("/_site/reviews")({
  head: () => seo("Customer Reviews", "Read what visitors say about stays, food and treks at Naneghat, and share your own experience."),
  component: Reviews,
});

function Reviews() {
  const { t } = useT();
  const db = useDb();
  const [form, setForm] = useState({ name: "", place: "", rating: 5, text: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [sort, setSort] = useState("new");
  const list = db.reviews
    .filter((r) => r.status === "approved")
    .sort((a, b) => (sort === "high" ? b.rating - a.rating : sort === "low" ? a.rating - b.rating : b.createdAt.localeCompare(a.createdAt)));
  const avg = list.length ? list.reduce((n, r) => n + r.rating, 0) / list.length : 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Errors = {};
    if (form.name.trim().length < 2) err["name"] = t("Please enter your full name.");
    if (form.text.trim().length < 15) err["text"] = t("Please write at least 15 characters.");
    setErrors(err);
    if (Object.keys(err).length) return toast.error(t("Please correct the highlighted fields."));
    const text = form.text.trim();
    upsert("reviews", { id: uid("RV"), name: form.name.trim(), place: form.place.trim() || "—", rating: form.rating, text: { en: text, mr: text }, status: "pending", featured: false, createdAt: new Date().toISOString() });
    setForm({ name: "", place: "", rating: 5, text: "" });
    setSent(true);
    toast.success(t("Thank you! Your review was submitted for approval."));
  };

  return (
    <>
      <PageHero image="img:family" eyebrow={t("Customer Reviews")} title={t("What our guests say")} subtitle={t("Honest experiences from travellers who visited Naneghat.")} />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border bg-card p-5 shadow-soft">
              <div className="flex items-center gap-4">
                <span className="font-display text-5xl font-semibold text-primary">{avg.toFixed(1)}</span>
                <div>
                  <Stars value={avg} showValue={false} size={18} />
                  <p className="text-sm text-muted-foreground">{list.length} {t("published reviews")}</p>
                </div>
              </div>
              <Select aria-label={t("Sort by")} className="w-auto" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="new">{t("Newest first")}</option>
                <option value="high">{t("Highest rating")}</option>
                <option value="low">{t("Lowest rating")}</option>
              </Select>
            </div>
            {list.length === 0 ? (
              <Empty icon="star" title={t("No reviews yet")} text={t("Be the first to share your experience.")} />
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {list.map((r) => (
                  <ReviewCard key={r.id} r={r} />
                ))}
              </div>
            )}
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Panel title={t("Share your experience")}>
              {sent && (
                <p className="mb-4 flex items-start gap-2 rounded-xl bg-success/12 px-3 py-2 text-sm font-medium text-success">
                  <Icon name="check" size={16} className="mt-0.5" /> {t("Thank you! Your review was submitted for approval.")}
                </p>
              )}
              <form onSubmit={submit} noValidate className="grid gap-4">
                <Field label={t("Full name")} required error={errors["name"]}>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </Field>
                <Field label={t("Your city (optional)")}>
                  <Input value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
                </Field>
                <div>
                  <span className="mb-1.5 block text-sm font-semibold">{t("Your rating")}</span>
                  <div className="flex gap-1" role="radiogroup" aria-label={t("Your rating")}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={form.rating === n} aria-label={`${n} / 5`} onClick={() => setForm({ ...form, rating: n })} className={"grid h-10 w-10 place-items-center rounded-full transition hover:bg-secondary " + (n <= form.rating ? "text-gold" : "text-border")}>
                        <Icon name="star" size={24} fill />
                      </button>
                    ))}
                  </div>
                </div>
                <Field label={t("Your review")} required error={errors["text"]}>
                  <Textarea rows={4} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} maxLength={500} />
                </Field>
                <Btn type="submit">{t("Submit review")}</Btn>
                <p className="text-xs text-muted-foreground">{t("Reviews appear on the site after the Samiti approves them.")}</p>
              </form>
            </Panel>
          </aside>
        </div>
      </Section>
    </>
  );
}
