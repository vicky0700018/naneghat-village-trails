import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Empty, Field, Img, Input, PaymentPicker, PersonFields, Select, Textarea, btn, personErrors, toast, type Errors } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { Confirmation, Panel, Row } from "@/components/site/booking";
import { saveCustomer } from "@/lib/catalog";
import { addDays, fmtDate, inr, todayIso, txn, uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { hotelAmount, initialPayStatus, nightsBetween, roomsFree, roomsNeeded } from "@/lib/logic";
import { nums, strs } from "@/lib/search";
import { noindex } from "@/lib/seo";
import { upsert, useDb } from "@/lib/store";
import type { HotelBooking, PayMethod, Person } from "@/lib/types";

export const Route = createFileRoute("/_site/hotel-booking")({
  validateSearch: (s: Record<string, unknown>) => ({ ...strs(s, ["hotel", "room", "in", "out"] as const), ...nums(s, ["guests"] as const) }),
  head: () => noindex("Hotel Booking"),
  component: HotelBookingPage,
});

function HotelBookingPage() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const search = Route.useSearch();
  const [hotelId, setHotelId] = useState(search.hotel ?? "");
  const [roomId, setRoomId] = useState(search.room ?? "");
  const [inD, setIn] = useState(search.in ?? "");
  const [outD, setOut] = useState(search.out ?? "");
  const [guests, setGuests] = useState(Math.max(1, search.guests ?? 2));
  const [roomsN, setRoomsN] = useState(0);
  const [person, setPerson] = useState<Person>({ name: "", mobile: "", email: "" });
  const [pay, setPay] = useState<PayMethod>("cash");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<HotelBooking | null>(null);

  const hotels = db.hotels.filter((h) => h.status === "approved" && h.available);
  const hotel = hotels.find((h) => h.id === hotelId);
  const rooms = db.rooms.filter((r) => r.hotelId === hotelId && r.available);
  const room = rooms.find((r) => r.id === roomId);
  const nights = nightsBetween(inD, outD);
  const free = room && nights > 0 ? roomsFree(room, db.hotelBookings, inD, outD) : 0;
  const need = room ? roomsNeeded(guests, room.capacity) : 1;
  const count = Math.max(need, roomsN);
  const amount = room ? hotelAmount(room.price, nights, count) : 0;
  const today = todayIso();

  if (done) {
    const h = db.hotels.find((x) => x.id === done.hotelId);
    const r = db.rooms.find((x) => x.id === done.roomId);
    return (
      <Section>
        <Confirmation
          title={t("Booking request received")}
          text={t("Your request has been sent to the host. You will be contacted once it is approved.")}
          id={done.id}
          pay={done}
          actions={
            <>
              <Link to="/stay-hotels" className={btn("outline", "sm")}>{t("Browse more stays")}</Link>
              <Link to="/local-food" className={btn("primary", "sm")}>{t("Order local food")}</Link>
            </>
          }
        >
          <Row label={t("Hotel")}>{tx(h?.name)}</Row>
          <Row label={t("Room")}>{tx(r?.name)} × {done.rooms}</Row>
          <Row label={t("Check-in")}>{fmtDate(done.checkIn, lang)}</Row>
          <Row label={t("Check-out")}>{fmtDate(done.checkOut, lang)}</Row>
          <Row label={t("Guests")}>{done.guests}</Row>
          <Row label={t("Guest name")}>{done.customer.name}</Row>
          <Row label={t("Total amount")}>{inr(done.amount)}</Row>
        </Confirmation>
      </Section>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Errors = personErrors(person, t);
    if (!hotel) err["hotel"] = t("Please select a hotel.");
    if (!room) err["room"] = t("Please select a room type.");
    if (!inD || inD < today) err["in"] = t("Choose a check-in date from today onwards.");
    if (nights <= 0) err["out"] = t("Check-out must be after check-in.");
    if (guests < 1) err["guests"] = t("Enter at least 1 guest.");
    if (room && nights > 0 && count > free) err["room"] = free === 0 ? t("This room type is fully booked for these dates.") : `${t("Only this many rooms are free for these dates:")} ${free}`;
    setErrors(err);
    if (Object.keys(err).length || !hotel || !room) return toast.error(t("Please correct the highlighted fields."));
    const booking: HotelBooking = {
      id: uid("HB"),
      hotelId: hotel.id,
      roomId: room.id,
      customer: { name: person.name.trim(), mobile: person.mobile.trim(), email: person.email.trim() },
      checkIn: inD,
      checkOut: outD,
      guests,
      rooms: count,
      amount,
      status: "pending",
      payMethod: pay,
      payStatus: initialPayStatus(pay),
      txnId: pay === "cash" ? "" : txn(),
      createdAt: new Date().toISOString(),
      note: note.trim(),
    };
    if (!upsert("hotelBookings", booking)) return toast.error(t("Could not save. Browser storage is full."));
    saveCustomer(booking.customer);
    toast.success(t("Booking request sent"));
    setDone(booking);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHero image="img:room1" eyebrow={t("Hotel Booking")} title={t("Request your stay")} subtitle={t("Choose a hotel, room and dates. The host confirms every request.")} />
      <Section>
        {hotels.length === 0 ? (
          <Empty icon="bed" title={t("No stays are open for booking right now")} />
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-6">
              <Panel title={t("Stay details")}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t("Hotel")} required error={errors["hotel"]}>
                    <Select value={hotelId} onChange={(e) => { setHotelId(e.target.value); setRoomId(""); }}>
                      <option value="">{t("Select a hotel")}</option>
                      {hotels.map((h) => (
                        <option key={h.id} value={h.id}>{tx(h.name)}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t("Room type")} required error={errors["room"]}>
                    <Select value={roomId} onChange={(e) => setRoomId(e.target.value)} disabled={!hotelId}>
                      <option value="">{t("Select a room type")}</option>
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>{tx(r.name)} — {inr(r.price)} · {t("Sleeps")} {r.capacity}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t("Check-in")} required error={errors["in"]}>
                    <Input type="date" min={today} value={inD} onChange={(e) => { setIn(e.target.value); if (outD && outD <= e.target.value) setOut(addDays(e.target.value, 1)); }} />
                  </Field>
                  <Field label={t("Check-out")} required error={errors["out"]}>
                    <Input type="date" min={inD ? addDays(inD, 1) : today} value={outD} onChange={(e) => setOut(e.target.value)} />
                  </Field>
                  <Field label={t("Guests")} required error={errors["guests"]}>
                    <Input type="number" min={1} max={30} value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))} />
                  </Field>
                  <Field label={t("Number of rooms")} hint={room ? `${t("Minimum for your group:")} ${need}` : undefined}>
                    <Input type="number" min={need} max={10} value={count} onChange={(e) => setRoomsN(Number(e.target.value) || 0)} />
                  </Field>
                </div>
                {room && nights > 0 && (
                  <p className={"mt-4 rounded-xl px-3 py-2 text-sm font-semibold " + (count <= free ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive")}>
                    {count <= free ? `${t("Available")} — ${free} ${t("room(s) free for your dates")}` : t("Not enough rooms free for these dates. Try other dates or another room type.")}
                  </p>
                )}
              </Panel>
              <Panel title={t("Guest information")}>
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
                {hotel && <Img src={(room?.image ?? hotel.images[0])} alt={tx(hotel.name)} className="mb-4 aspect-[16/10] w-full rounded-2xl" />}
                <dl className="divide-y">
                  <Row label={t("Hotel")}>{hotel ? tx(hotel.name) : "—"}</Row>
                  <Row label={t("Room")}>{room ? `${tx(room.name)} × ${count}` : "—"}</Row>
                  <Row label={t("Nights")}>{nights || "—"}</Row>
                  <Row label={t("Price per night")}>{room ? inr(room.price) : "—"}</Row>
                  <Row label={t("Total amount")}><span className="font-display text-xl text-primary">{inr(amount)}</span></Row>
                </dl>
                <Btn type="submit" variant="gold" className="mt-5 w-full">{t("Submit booking request")}</Btn>
              </Panel>
            </aside>
          </form>
        )}
      </Section>
    </>
  );
}
