import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, ImagesInput, Input, PersonFields, Textarea, btn, personErrors, toast, type Errors } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { Panel } from "@/components/site/booking";
import { AMENITIES } from "@/lib/catalog";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { mutate } from "@/lib/store";
import type { Hotel, Person, Room } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/hotel-registration")({
  head: () => seo("Hotel Owner Registration", "Register your hotel or homestay with the Naneghat Gramparyatan Samiti and receive booking requests from visitors."),
  component: HotelRegistration,
});

type RoomDraft = { name: string; price: string; capacity: string; total: string };
const blankRoom = (): RoomDraft => ({ name: "", price: "", capacity: "2", total: "1" });

function HotelRegistration() {
  const { t } = useT();
  const [name, setName] = useState("");
  const [owner, setOwner] = useState<Person>({ name: "", mobile: "", email: "" });
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [amenities, setAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [rooms, setRooms] = useState<RoomDraft[]>([blankRoom()]);
  const [errors, setErrors] = useState<Errors>({});
  const [doneId, setDoneId] = useState("");

  const setRoom = (i: number, change: Partial<RoomDraft>) => setRooms((rs) => rs.map((r, j) => (j === i ? { ...r, ...change } : r)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = personErrors(owner, t);
    if (name.trim().length < 3) err["hotel"] = t("Enter the hotel or homestay name.");
    if (address.trim().length < 8) err["address"] = t("Enter the full address.");
    if (description.trim().length < 20) err["description"] = t("Please write at least 20 characters.");
    rooms.forEach((r, i) => {
      if (r.name.trim().length < 2 || !(Number(r.price) > 0) || !(Number(r.capacity) >= 1) || !(Number(r.total) >= 1)) err["room" + i] = t("Enter a room name, a price above 0, capacity and number of rooms.");
    });
    setErrors(err);
    if (Object.keys(err).length) return toast.error(t("Please correct the highlighted fields."));
    const id = uid("H");
    const hotel: Hotel = {
      id,
      name: { en: name.trim(), mr: name.trim() },
      ownerName: owner.name.trim(),
      mobile: owner.mobile.trim(),
      email: owner.email.trim(),
      location: { en: address.trim(), mr: address.trim() },
      description: { en: description.trim(), mr: description.trim() },
      amenities,
      images,
      rating: 0,
      status: "pending",
      available: true,
      createdAt: new Date().toISOString(),
    };
    const newRooms: Room[] = rooms.map((r, i) => ({ id: `${id}-R${i + 1}`, hotelId: id, name: { en: r.name.trim(), mr: r.name.trim() }, price: Number(r.price), capacity: Number(r.capacity), total: Number(r.total), available: true, image: images[0] ?? "" }));
    if (!mutate((db) => ({ ...db, hotels: [hotel, ...db.hotels], rooms: [...db.rooms, ...newRooms] }))) return toast.error(t("Could not save. Browser storage is full. Try fewer or smaller photos."));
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
          <p className="mt-2 text-muted-foreground">{t("Thank you. The Samiti will review your hotel registration. Your listing becomes visible to visitors after approval.")}</p>
          <p className="mt-4 inline-block rounded-full bg-secondary px-4 py-1.5 text-sm">{t("Reference")}: <strong>{doneId}</strong></p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/" className={btn("outline")}>{t("Back to Home")}</Link>
            <Link to="/hotel-owner/login" className={btn("primary")}>{t("Hotel Owner Login")}</Link>
          </div>
        </div>
      </Section>
    );

  return (
    <>
      <PageHero image="img:hotel1" eyebrow={t("Hotel Owner Registration")} title={t("Register your hotel or homestay")} subtitle={t("Join the Samiti's tourism platform. Registrations are reviewed before they go live.")} />
      <Section>
        <form onSubmit={submit} noValidate className="mx-auto max-w-4xl space-y-6">
          <Panel title={t("Hotel details")}>
            <div className="grid gap-4">
              <Field label={t("Hotel name")} required error={errors["hotel"]}>
                <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
              </Field>
              <Field label={t("Address")} required error={errors["address"]}>
                <Textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} maxLength={200} />
              </Field>
              <Field label={t("Description")} required error={errors["description"]} hint={t("Tell visitors what makes your place special.")}>
                <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={600} />
              </Field>
            </div>
          </Panel>
          <Panel title={t("Owner details")}>
            <PersonFields value={owner} onChange={setOwner} errors={errors} />
          </Panel>
          <Panel title={t("Room details")}>
            <div className="space-y-4">
              {rooms.map((r, i) => (
                <div key={i} className="rounded-2xl border bg-background/60 p-4">
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_auto] sm:items-end">
                    <Field label={t("Room type")} required>
                      <Input value={r.name} onChange={(e) => setRoom(i, { name: e.target.value })} placeholder={t("e.g. Family Room")} />
                    </Field>
                    <Field label={t("Price per night (₹)")} required>
                      <Input type="number" min={1} value={r.price} onChange={(e) => setRoom(i, { price: e.target.value })} />
                    </Field>
                    <Field label={t("Capacity")} required>
                      <Input type="number" min={1} value={r.capacity} onChange={(e) => setRoom(i, { capacity: e.target.value })} />
                    </Field>
                    <Field label={t("No. of rooms")} required>
                      <Input type="number" min={1} value={r.total} onChange={(e) => setRoom(i, { total: e.target.value })} />
                    </Field>
                    <button type="button" disabled={rooms.length === 1} onClick={() => setRooms((rs) => rs.filter((_, j) => j !== i))} aria-label={t("Remove room")} className="grid h-10 w-10 place-items-center rounded-full text-destructive hover:bg-destructive/10 disabled:opacity-30">
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                  {errors["room" + i] && <p role="alert" className="mt-2 text-xs font-medium text-destructive">{errors["room" + i]}</p>}
                </div>
              ))}
              <Btn variant="soft" size="sm" onClick={() => setRooms((rs) => [...rs, blankRoom()])}><Icon name="plus" size={15} /> {t("Add another room type")}</Btn>
            </div>
          </Panel>
          <Panel title={t("Amenities")}>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((a) => {
                const on = amenities.includes(a);
                return (
                  <button key={a} type="button" aria-pressed={on} onClick={() => setAmenities((cur) => (on ? cur.filter((x) => x !== a) : [...cur, a]))} className={cn("rounded-full border px-4 py-2 text-sm font-semibold transition", on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50")}>
                    {on && "✓ "}{t(a)}
                  </button>
                );
              })}
            </div>
          </Panel>
          <Panel title={t("Hotel photographs")}>
            <ImagesInput value={images} onChange={setImages} />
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
