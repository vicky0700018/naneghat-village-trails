import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, DemoNote, Field, Icon, Img, Input, PersonFields, Textarea, btn, personErrors, toast, type Errors } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { Panel } from "@/components/site/booking";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { upsert, useDb } from "@/lib/store";
import type { Person } from "@/lib/types";

export const Route = createFileRoute("/_site/contact")({
  head: () => seo("Contact Us", "Contact the Naneghat Gramparyatan Samiti for stays, food, treks, group visits and partner registrations."),
  component: Contact,
});

function Contact() {
  const { t, tx } = useT();
  const { settings: s } = useDb();
  const [person, setPerson] = useState<Person>({ name: "", mobile: "", email: "" });
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = personErrors(person, t);
    if (subject.trim().length < 3) err["subject"] = t("Please enter a subject.");
    if (message.trim().length < 10) err["message"] = t("Please write at least 10 characters.");
    setErrors(err);
    if (Object.keys(err).length) return toast.error(t("Please correct the highlighted fields."));
    upsert("messages", { id: uid("MSG"), ...person, subject: subject.trim(), message: message.trim(), createdAt: new Date().toISOString() });
    setPerson({ name: "", mobile: "", email: "" });
    setSubject("");
    setMessage("");
    setSent(true);
    toast.success(t("Message sent. The Samiti will get back to you."));
  };

  const info = [
    ["home", t("Organization"), t("Naneghat Gramparyatan Samiti"), undefined],
    ["pin", t("Location"), tx(s.address), s.mapUrl],
    ["phone", t("Contact number"), s.phone, "tel:" + s.phone.replace(/\s/g, "")],
    ["mail", t("Email"), s.email, "mailto:" + s.email],
  ] as const;

  return (
    <>
      <PageHero image="img:pass" eyebrow={t("Contact Us")} title={t("Get in touch with the Samiti")} subtitle={t("Questions about stays, food, treks or group visits? Write to us.")} />
      <Section>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-5">
            {info.map(([icon, label, value, href]) => (
              <div key={label} className="flex gap-4 rounded-3xl border bg-card p-5 shadow-soft">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary text-gold"><Icon name={icon} size={22} /></span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-earth uppercase">{label}</p>
                  {href ? (
                    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="font-semibold break-words text-deep hover:text-primary">{value}</a>
                  ) : (
                    <p className="font-semibold text-deep">{value}</p>
                  )}
                </div>
              </div>
            ))}
            <DemoNote>{t("The phone number and email shown here are placeholders until the actual contact details are provided.")}</DemoNote>
          </div>
          <Panel title={t("Send us a message")}>
            {sent && (
              <p className="mb-4 flex items-start gap-2 rounded-xl bg-success/12 px-3 py-2 text-sm font-medium text-success">
                <Icon name="check" size={16} className="mt-0.5" /> {t("Message sent. The Samiti will get back to you.")}
              </p>
            )}
            <form onSubmit={submit} noValidate className="grid gap-4">
              <PersonFields value={person} onChange={setPerson} errors={errors} />
              <Field label={t("Subject")} required error={errors["subject"]}>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={100} />
              </Field>
              <Field label={t("Message")} required error={errors["message"]}>
                <Textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} />
              </Field>
              <Btn type="submit" className="justify-self-start">{t("Send message")}</Btn>
            </form>
          </Panel>
        </div>

        <div className="relative mt-10 overflow-hidden rounded-3xl border shadow-soft">
          <Img src="img:viewpoint" alt="" className="h-72 w-full md:h-96" />
          <div className="absolute inset-0 bg-deep/70" />
          <svg viewBox="0 0 800 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-cream/25" aria-hidden="true">
            <path d="M0 220C120 180 180 260 300 210S480 120 560 170 720 240 800 190" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 8" />
            <path d="M0 90C140 130 220 60 340 100S520 180 640 120 760 70 800 90" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-cream">
            <div>
              <span className="mx-auto grid h-14 w-14 animate-bounce place-items-center rounded-full bg-gold text-night shadow-gold"><Icon name="pin" size={26} /></span>
              <h2 className="mt-4 text-2xl font-semibold">{t("Naneghat, Maharashtra")}</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-cream/85">{tx(s.address)}</p>
              <a href={s.mapUrl} target="_blank" rel="noreferrer" className={btn("gold", "md", "mt-5")}>{t("Open in Maps")} <Icon name="arrow" size={16} /></a>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
