import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Badge, Field, Icon, Img, Input, Stars, StatusBadge, btn } from "@/components/kit";
import { Meta, NotFoundBlock, Section } from "@/components/site/blocks";
import { Panel } from "@/components/site/booking";
import { addDays, inr, todayIso } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { nightsBetween, roomsFree } from "@/lib/logic";
import { seo } from "@/lib/seo";
import { useDb, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/hotel-details/$id")({
  head: () => seo("Hotel Details", "Photos, rooms, prices, amenities and availability for a Naneghat homestay."),
  component: HotelDetails,
});

function HotelDetails() {
  const { id } = Route.useParams();
  const { t, tx } = useT();
  const db = useDb();
  const hydrated = useHydrated();
  const [shot, setShot] = useState(0);
  const [inD, setIn] = useState("");
  const [outD, setOut] = useState("");
  const [guests, setGuests] = useState(2);
  const h = db.hotels.find((x) => x.id === id && x.status === "approved");
  if (!h) {
    if (!hydrated) return <div className="container-x py-32 text-center text-muted-foreground">{t("Loading…")}</div>;
    return (
      <NotFoundBlock title={t("Stay not found")} text={t("This hotel or homestay is not listed any more.")}>
        <Link to="/stay-hotels" className={btn("primary")}>{t("View All Stays")}</Link>
      </NotFoundBlock>
    );
  }
  const rooms = db.rooms.filter((r) => r.hotelId === h.id);
  const nights = nightsBetween(inD, outD);
  const today = todayIso();
  const shots = h.images.length ? h.images : [""];

  return (
    <Section className="pt-8 md:pt-12">
      <nav className="mb-5 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link to="/stay-hotels" className="hover:text-primary">{t("Hotels & Homestays")}</Link>
        <Icon name="right" size={14} /> <span className="truncate font-semibold text-deep">{tx(h.name)}</span>
      </nav>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_9rem]">
        <Img src={shots[shot]} alt={tx(h.name)} eager className="aspect-[16/9] w-full rounded-3xl shadow-lift" />
        <div className="flex gap-3 overflow-x-auto lg:flex-col">
          {shots.map((s, i) => (
            <button key={i} type="button" onClick={() => setShot(i)} aria-label={t("Photo") + " " + (i + 1)} className={cn("h-20 w-28 shrink-0 overflow-hidden rounded-2xl ring-2 transition lg:h-24 lg:w-full", i === shot ? "ring-gold" : "ring-transparent opacity-75 hover:opacity-100")}>
              <Img src={s} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold text-deep md:text-4xl">{tx(h.name)}</h1>
              <StatusBadge status={h.available ? "available" : "unavailable"} />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              <Stars value={h.rating} />
              <Meta icon="pin">{tx(h.location)}</Meta>
              <Meta icon="user">{t("Host")}: {h.ownerName}</Meta>
            </div>
            <p className="mt-5 leading-relaxed text-muted-foreground">{tx(h.description)}</p>
          </div>
          <div>
            <h2 className="mb-3 text-xl font-semibold text-deep">{t("Amenities")}</h2>
            <div className="flex flex-wrap gap-2">
              {h.amenities.map((a) => (
                <Badge key={a} className="bg-secondary px-3 py-1.5 text-sm text-secondary-foreground">
                  <Icon name="check" size={13} className="text-success" /> {t(a)}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <h2 className="mb-4 text-xl font-semibold text-deep">{t("Rooms & prices")}</h2>
            <div className="space-y-4">
              {rooms.length === 0 && <p className="text-sm text-muted-foreground">{t("No rooms have been added yet.")}</p>}
              {rooms.map((r) => {
                const free = nights > 0 ? roomsFree(r, db.hotelBookings, inD, outD) : r.available ? r.total : 0;
                const ok = h.available && free > 0 && free * r.capacity >= guests;
                return (
                  <div key={r.id} className="grid gap-4 rounded-3xl border bg-card p-4 shadow-soft sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-center">
                    <Img src={r.image} alt={tx(r.name)} className="aspect-[4/3] w-full rounded-2xl" />
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-deep">{tx(r.name)}</h3>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                        <Meta icon="users">{t("Sleeps")} {r.capacity}</Meta>
                        <Meta icon="bed">{r.total} {t("rooms of this type")}</Meta>
                      </div>
                      <p className={cn("mt-2 text-xs font-semibold", ok ? "text-success" : "text-destructive")}>
                        {!r.available || !h.available ? t("Currently not taking bookings") : nights > 0 ? (ok ? `${free} ${t("available for your dates")}` : t("Not available for the selected dates or guests")) : t("Select dates to check availability")}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-display text-2xl font-semibold text-primary">{inr(r.price)}</span> / {t("night")}
                      </p>
                      {ok ? (
                        <Link to="/hotel-booking" search={{ hotel: h.id, room: r.id, guests, ...(inD ? { in: inD } : {}), ...(outD ? { out: outD } : {}) }} className={btn("primary", "sm")}>
                          {t("Book this room")}
                        </Link>
                      ) : (
                        <span className={btn("soft", "sm", "pointer-events-none opacity-60")}>{t("Unavailable")}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <Panel title={t("Check availability")}>
            <div className="grid gap-4">
              <Field label={t("Check-in")}>
                <Input type="date" min={today} value={inD} onChange={(e) => { setIn(e.target.value); if (outD && outD <= e.target.value) setOut(addDays(e.target.value, 1)); }} />
              </Field>
              <Field label={t("Check-out")}>
                <Input type="date" min={inD ? addDays(inD, 1) : today} value={outD} onChange={(e) => setOut(e.target.value)} />
              </Field>
              <Field label={t("Guests")}>
                <Input type="number" min={1} max={20} value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))} />
              </Field>
              {nights > 0 && <p className="text-sm font-semibold text-deep">{nights} {t("night(s)")}</p>}
              <p className="text-xs text-muted-foreground">{t("Availability is shown from demo data and updates as booking requests are made.")}</p>
            </div>
          </Panel>
          <Panel title={t("Contact details")}>
            <div className="space-y-2.5 text-sm">
              <p className="flex gap-2"><Icon name="user" size={16} className="mt-0.5 text-earth" /> {h.ownerName}</p>
              <a href={"tel:" + h.mobile.replace(/\s/g, "")} className="flex gap-2 hover:text-primary"><Icon name="phone" size={16} className="mt-0.5 text-earth" /> {h.mobile}</a>
              <a href={"mailto:" + h.email} className="flex gap-2 break-all hover:text-primary"><Icon name="mail" size={16} className="mt-0.5 text-earth" /> {h.email}</a>
              <p className="flex gap-2"><Icon name="pin" size={16} className="mt-0.5 text-earth" /> {tx(h.location)}</p>
              <p className="pt-1 text-xs text-muted-foreground">{t("Sample contact details shown for the demo.")}</p>
            </div>
          </Panel>
        </aside>
      </div>
    </Section>
  );
}
