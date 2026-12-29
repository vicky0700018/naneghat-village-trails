import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImageInput, Input, L, PersonFields, Select, Textarea, btn, personErrors, toast, type Errors } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { Panel } from "@/components/site/booking";
import { FOOD_CATS } from "@/lib/catalog";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { upsert } from "@/lib/store";
import type { Person } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/vendor-registration")({
  head: () => seo("Food Vendor Registration", "Register your food business with the Naneghat Gramparyatan Samiti and receive food orders from visitors."),
  component: VendorRegistration,
});

const TYPES = [L("Home kitchen"), L("Food stall"), L("Restaurant / khanaval"), L("Women's self-help group")];

function VendorRegistration() {
  const { t } = useT();
  const [name, setName] = useState("");
  const [owner, setOwner] = useState<Person>({ name: "", mobile: "", email: "" });
  const [address, setAddress] = useState("");
  const [type, setType] = useState(TYPES[0] ?? "");
  const [years, setYears] = useState("");
  const [description, setDescription] = useState("");
  const [cats, setCats] = useState<string[]>([]);
  const [image, setImage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [doneId, setDoneId] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = personErrors(owner, t);
    if (name.trim().length < 3) err["vendor"] = t("Enter your business name.");
    if (address.trim().length < 8) err["address"] = t("Enter the full address.");
    if (cats.length === 0) err["cats"] = t("Select at least one food category.");
    if (description.trim().length < 20) err["description"] = t("Please write at least 20 characters.");
    setErrors(err);
    if (Object.keys(err).length) return toast.error(t("Please correct the highlighted fields."));
    const id = uid("V");
    const info = `${description.trim()} (${type}${years ? ", " + years + " yrs" : ""})`;
    const ok = upsert("vendors", {
      id,
      name: { en: name.trim(), mr: name.trim() },
      ownerName: owner.name.trim(),
      mobile: owner.mobile.trim(),
      email: owner.email.trim(),
      address: { en: address.trim(), mr: address.trim() },
      categories: cats,
      description: { en: info, mr: info },
      image,
      rating: 0,
      status: "pending",
      active: true,
      createdAt: new Date().toISOString(),
    });
    if (!ok) return toast.error(t("Could not save. Browser storage is full. Try fewer or smaller photos."));
    setDoneId(id);
    toast.success(t("Registration submitted"));
    window.scrollTo({ top: 0 });
  };

  if (doneId)
    return (
      <Section>
        <div className="mx-auto max-w-xl rounded-3xl border bg-card p-8 text-center shadow-lift">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-night"><Icon name="check" size={30} /></span>
          <h1 className="mt-4 text-2xl font-semibold text-deep">{t("Registration submitted")}</h1>
          <p className="mt-2 text-muted-foreground">{t("Thank you. The Samiti will review your vendor registration. Your food listings become visible to visitors after approval.")}</p>
          <p className="mt-4 inline-block rounded-full bg-secondary px-4 py-1.5 text-sm">{t("Reference")}: <strong>{doneId}</strong></p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/" className={btn("outline")}>{t("Back to Home")}</Link>
            <Link to="/food-vendor/login" className={btn("primary")}>{t("Food Vendor Login")}</Link>
          </div>
        </div>
      </Section>
    );

  return (
    <>
      <PageHero image="img:snacks" eyebrow={t("Food Vendor Registration")} title={t("Register as a food vendor")} subtitle={t("Bring your village kitchen to every visitor. Listings go live after Samiti approval.")} />
      <Section>
        <form onSubmit={submit} noValidate className="mx-auto max-w-4xl space-y-6">
          <Panel title={t("Vendor information")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Business name")} required error={errors["vendor"]} className="sm:col-span-2">
                <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
              </Field>
              <Field label={t("Business type")}>
                <Select value={type} onChange={(e) => setType(e.target.value)}>
                  {TYPES.map((x) => (
                    <option key={x} value={x}>{t(x)}</option>
                  ))}
                </Select>
              </Field>
              <Field label={t("Years in business (optional)")}>
                <Input type="number" min={0} max={80} value={years} onChange={(e) => setYears(e.target.value)} />
              </Field>
              <Field label={t("Address")} required error={errors["address"]} className="sm:col-span-2">
                <Textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} maxLength={200} />
              </Field>
            </div>
          </Panel>
          <Panel title={t("Contact details")}>
            <PersonFields value={owner} onChange={setOwner} errors={errors} />
          </Panel>
          <Panel title={t("Food categories")}>
            <div className="flex flex-wrap gap-2">
              {FOOD_CATS.map((c) => {
                const on = cats.includes(c.id);
                return (
                  <button key={c.id} type="button" aria-pressed={on} onClick={() => setCats((cur) => (on ? cur.filter((x) => x !== c.id) : [...cur, c.id]))} className={cn("rounded-full border px-4 py-2 text-sm font-semibold transition", on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50")}>
                    {on && "✓ "}{t(c.label)}
                  </button>
                );
              })}
            </div>
            {errors["cats"] && <p role="alert" className="mt-2 text-xs font-medium text-destructive">{errors["cats"]}</p>}
          </Panel>
          <Panel title={t("Business information")}>
            <div className="grid gap-4">
              <Field label={t("About your food business")} required error={errors["description"]} hint={t("What do you cook, and what are you known for?")}>
                <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
              </Field>
              <div>
                <span className="mb-1.5 block text-sm font-semibold">{t("Photo of your food or stall (optional)")}</span>
                <ImageInput value={image} onChange={setImage} />
              </div>
            </div>
          </Panel>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">{t("By submitting you agree to be contacted by the Samiti for verification.")}</p>
            <Btn type="submit" variant="gold" size="lg">{t("Submit registration")}</Btn>
          </div>
        </form>
      </Section>
    </>
  );
}
