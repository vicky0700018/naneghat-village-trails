import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Empty, Field, Img, Input, PaymentPicker, PersonFields, Select, Textarea, btn, personErrors, toast, type Errors } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { Confirmation, Panel, Row } from "@/components/site/booking";
import { saveCustomer } from "@/lib/catalog";
import { fmtDate, inr, todayIso, txn, uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { initialPayStatus } from "@/lib/logic";
import { strs } from "@/lib/search";
import { noindex } from "@/lib/seo";
import { upsert, useDb } from "@/lib/store";
import type { PayMethod, Person, TourBooking } from "@/lib/types";

export const Route = createFileRoute("/_site/tour-booking")({
  validateSearch: (s: Record<string, unknown>) => strs(s, ["pkg", "date"] as const),
  head: () => noindex("Tour Booking"),
  component: TourBookingPage,
});

function TourBookingPage() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const search = Route.useSearch();
  const [pkgId, setPkgId] = useState(search.pkg ?? "");
  const [date, setDate] = useState(search.date ?? "");
  const [people, setPeople] = useState(2);
  const [person, setPerson] = useState<Person>({ name: "", mobile: "", email: "" });
  const [pay, setPay] = useState<PayMethod>("cash");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<TourBooking | null>(null);

  const packages = db.packages.filter((p) => p.active);
  const pkg = packages.find((p) => p.id === pkgId);
  const today = todayIso();
  const dates = (pkg?.dates ?? []).filter((d) => d >= today).sort();
  const taken = pkg && date ? db.tourBookings.filter((b) => b.packageId === pkg.id && b.date === date && (b.status === "pending" || b.status === "confirmed")).reduce((n, b) => n + b.participants, 0) : 0;
  const left = pkg ? Math.max(0, pkg.maxGroup - taken) : 0;
  const amount = pkg ? pkg.price * people : 0;

  if (done) {
    const p = db.packages.find((x) => x.id === done.packageId);
    return (
      <Section>
        <Confirmation
          title={t("Tour booking received")}
          text={t("The Samiti will confirm your booking and share the meeting point details.")}
          id={done.id}
          pay={done}
          actions={
            <>
              <Link to="/trekking-tours" className={btn("outline", "sm")}>{t("Browse more packages")}</Link>
              <Link to="/stay-hotels" className={btn("primary", "sm")}>{t("Find a stay")}</Link>
            </>
          }
        >
          <Row label={t("Package")}>{tx(p?.name)}</Row>
          <Row label={t("Travel date")}>{fmtDate(done.date, lang)}</Row>
          <Row label={t("Participants")}>{done.participants}</Row>
          <Row label={t("Meeting point")}>{tx(p?.meetingPoint)}</Row>
          <Row label={t("Customer")}>{done.customer.name}</Row>
          <Row label={t("Total amount")}>{inr(done.amount)}</Row>
        </Confirmation>
      </Section>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = personErrors(person, t);
    if (!pkg) err["pkg"] = t("Please select a package.");
    if (!date || !dates.includes(date)) err["date"] = t("Please select one of the available dates.");
    if (people < 1) err["people"] = t("Enter at least 1 participant.");
    else if (pkg && date && people > left) err["people"] = left === 0 ? t("This date is fully booked.") : `${t("Only this many seats are left on this date:")} ${left}`;
    setErrors(err);
    if (Object.keys(err).length || !pkg) return toast.error(t("Please correct the highlighted fields."));
    const booking: TourBooking = {
      id: uid("TB"),
      packageId: pkg.id,
      customer: { name: person.name.trim(), mobile: person.mobile.trim(), email: person.email.trim() },
      date,
      participants: people,
      amount,
      status: "pending",
      payMethod: pay,
      payStatus: initialPayStatus(pay),
      txnId: pay === "cash" ? "" : txn(),
      createdAt: new Date().toISOString(),
      note: note.trim(),
    };
    if (!upsert("tourBookings", booking)) return toast.error(t("Could not save. Browser storage is full."));
    saveCustomer(booking.customer);
    toast.success(t("Tour booking sent"));
    setDone(booking);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHero image="img:naturewalk" eyebrow={t("Tour Booking")} title={t("Book your trek or tour")} subtitle={t("Pick a package, a date and your group size.")} />
      <Section>
        {packages.length === 0 ? (
          <Empty icon="mountain" title={t("No packages are open for booking right now")} />
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-6">
              <Panel title={t("Trip details")}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t("Selected package")} required error={errors["pkg"]} className="sm:col-span-2">
                    <Select value={pkgId} onChange={(e) => { setPkgId(e.target.value); setDate(""); }}>
                      <option value="">{t("Select a package")}</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>{tx(p.name)} — {inr(p.price)}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t("Travel date")} required error={errors["date"]} hint={pkg && dates.length === 0 ? t("No upcoming dates right now. Please contact the Samiti.") : undefined}>
                    <Select value={date} onChange={(e) => setDate(e.target.value)} disabled={!pkg}>
                      <option value="">{t("Select a date")}</option>
                      {dates.map((d) => (
                        <option key={d} value={d}>{fmtDate(d, lang)}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t("Number of participants")} required error={errors["people"]} hint={pkg && date ? `${left} ${t("seats left")}` : undefined}>
                    <Input type="number" min={1} max={pkg?.maxGroup ?? 30} value={people} onChange={(e) => setPeople(Math.max(0, Number(e.target.value) || 0))} />
                  </Field>
                </div>
              </Panel>
              <Panel title={t("Customer information")}>
                <PersonFields value={person} onChange={setPerson} errors={errors} />
                <Field label={t("Special requests (optional)")} className="mt-4">
                  <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
                </Field>
              </Panel>
              <Panel title={t("Payment")}>
                <PaymentPicker value={pay} onChange={setPay} />
              </Panel>
            </div>
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <Panel title={t("Booking summary")}>
                {pkg && <Img src={pkg.images[0]} alt={tx(pkg.name)} className="mb-4 aspect-[16/10] w-full rounded-2xl" />}
                <dl className="divide-y">
                  <Row label={t("Package")}>{pkg ? tx(pkg.name) : "—"}</Row>
                  <Row label={t("Travel date")}>{date ? fmtDate(date, lang) : "—"}</Row>
                  <Row label={t("Price per person")}>{pkg ? inr(pkg.price) : "—"}</Row>
                  <Row label={t("Participants")}>{people}</Row>
                  <Row label={t("Total amount")}><span className="font-display text-xl text-primary">{inr(amount)}</span></Row>
                </dl>
                <Btn type="submit" variant="gold" className="mt-5 w-full">{t("Confirm tour booking")}</Btn>
              </Panel>
            </aside>
          </form>
        )}
      </Section>
    </>
  );
}
