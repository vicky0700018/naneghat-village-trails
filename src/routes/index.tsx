import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Field, Icon, Img, Input, L, btn, type IconName } from "@/components/kit";
import { SiteLayout } from "@/components/site/SiteLayout";
import { DestinationCard, FoodCard, Heading, HotelCard, PackageCard, ReviewCard, Section } from "@/components/site/blocks";
import { addDays, todayIso } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => seo("Naneghat Gramparyatan", "Discover Naneghat in the Sahyadri: book village homestays, order authentic Maharashtrian food and join treks and tours run by local hosts."),
  component: Home,
});

const WHY: { icon: IconName; title: string; text: string }[] = [
  { icon: "mountain", title: L("Sahyadri at its grandest"), text: L("A dramatic pass, cliffs, forts and cloud-filled valleys within one small area.") },
  { icon: "compass", title: L("2,000 years of history"), text: L("Walk an ancient trade route with caves, inscriptions and a stone toll pot.") },
  { icon: "home", title: L("Stay with village families"), text: L("Clean homestays with warm hosts and meals cooked on a wood fire.") },
  { icon: "food", title: L("Authentic village food"), text: L("Pithla bhakri, thecha, puran poli and more — made fresh by local vendors.") },
  { icon: "shield", title: L("Local guides you can trust"), text: L("Trained village guides who know every trail, story and safe route.") },
  { icon: "leaf", title: L("Tourism that gives back"), text: L("Your visit supports local jobs, culture and care for the landscape.") },
];
const VILLAGE: { image: string; title: string; text: string }[] = [
  { image: "img:farming", title: L("Farm with the villagers"), text: L("Try paddy transplanting, harvesting and seasonal farm work.") },
  { image: "img:culture", title: L("Folk music evenings"), text: L("Songs, dance and stories around the courtyard lamp.") },
  { image: "img:thali", title: L("Cook on a chulha"), text: L("Learn to pat bhakri and pound thecha the traditional way.") },
  { image: "img:village", title: L("Bullock cart & village walk"), text: L("Slow down and see everyday life in a Sahyadri village.") },
];

function QuickSearch() {
  const { t } = useT();
  const navigate = useNavigate();
  const [inD, setIn] = useState("");
  const [outD, setOut] = useState("");
  const [guests, setGuests] = useState(2);
  const today = todayIso();
  return (
    <form
      className="grid gap-3 rounded-3xl bg-card/95 p-4 text-foreground shadow-lift backdrop-blur-md sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.7fr_auto] lg:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        navigate({ to: "/stay-hotels", search: { ...(inD ? { in: inD } : {}), ...(outD ? { out: outD } : {}), guests } });
      }}
    >
      <Field label={t("Check-in")}>
        <Input type="date" min={today} value={inD} onChange={(e) => { setIn(e.target.value); if (outD && outD <= e.target.value) setOut(addDays(e.target.value, 1)); }} />
      </Field>
      <Field label={t("Check-out")}>
        <Input type="date" min={inD ? addDays(inD, 1) : today} value={outD} onChange={(e) => setOut(e.target.value)} />
      </Field>
      <Field label={t("Guests")}>
        <Input type="number" min={1} max={20} value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))} />
      </Field>
      <Btn type="submit" variant="gold" className="w-full lg:w-auto">
        <Icon name="search" size={16} /> {t("Find a stay")}
      </Btn>
    </form>
  );
}

function Home() {
  const { t, tx } = useT();
  const db = useDb();
  const s = db.settings;
  const on = (k: string) => s.sections[k] !== false;
  const hotels = db.hotels.filter((h) => h.status === "approved");
  const liveVendors = new Set(db.vendors.filter((v) => v.status === "approved" && v.active).map((v) => v.id));
  const foods = db.foods.filter((f) => liveVendors.has(f.vendorId));
  const packages = db.packages.filter((p) => p.active);
  const reviews = db.reviews.filter((r) => r.status === "approved");
  const featuredReviews = [...reviews.filter((r) => r.featured), ...reviews.filter((r) => !r.featured)].slice(0, 3);
  const gallery = [...db.gallery.filter((g) => g.featured), ...db.gallery.filter((g) => !g.featured)].slice(0, 8);
  const more = (label: string) => (
    <>
      {label} <Icon name="arrow" size={16} />
    </>
  );

  return (
    <SiteLayout>
      {/* 1. Hero */}
      <section className="relative isolate overflow-hidden bg-night text-cream">
        <Img src={s.heroImage} alt={t("Naneghat mountain pass in the Sahyadri")} eager className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-night/55 via-night/35 to-night/85" />
        <div className="container-x flex min-h-[calc(100dvh-6rem)] flex-col justify-end pt-24 pb-10 md:pb-14">
          <div className="animate-rise max-w-4xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-cream/12 px-3.5 py-1.5 text-xs font-semibold tracking-[0.18em] text-gold uppercase backdrop-blur-sm">
              <Icon name="pin" size={13} /> {t("Naneghat · Maharashtra · India")}
            </p>
            <h1 className="text-4xl leading-[1.08] font-semibold text-balance sm:text-5xl lg:text-6xl">{tx(s.heroTitle)}</h1>
            <p className="mt-5 max-w-2xl text-base text-cream/90 md:text-lg">{tx(s.heroSubtitle)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/destinations" className={btn("gold", "lg")}>
                {t("Explore Destinations")}
              </Link>
              <Link to="/trekking-tours" className={btn("light", "lg")}>
                {t("Book Your Experience")}
              </Link>
            </div>
          </div>
          <div className="animate-rise mt-10 [animation-delay:150ms]">
            <QuickSearch />
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-cream/20 pt-6 text-sm sm:grid-cols-4">
            {(
              [
                [db.destinations.length, t("Destinations to explore")],
                [hotels.length, t("Hotels & homestays")],
                [foods.length, t("Local food items")],
                [packages.length, t("Treks & tour packages")],
              ] as const
            ).map(([n, label]) => (
              <div key={label}>
                <dt className="font-display text-3xl font-semibold text-gold">{n}+</dt>
                <dd className="text-cream/80">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 2. About */}
      {on("about") && (
        <Section>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="relative">
              <Img src="img:village" alt={t("A village in the Sahyadri foothills")} className="aspect-[4/3] w-full rounded-3xl shadow-lift" />
              <Img src="img:thali" alt={t("Traditional Maharashtrian thali")} className="absolute -right-3 -bottom-8 hidden aspect-square w-40 rounded-3xl border-4 border-background shadow-lift sm:block md:w-52" />
              <div className="absolute top-5 left-5 rounded-2xl bg-gold px-4 py-3 text-night shadow-gold">
                <p className="font-display text-2xl leading-none font-semibold">10</p>
                <p className="text-xs font-semibold">{t("Samiti members")}</p>
              </div>
            </div>
            <div>
              <Heading eyebrow={t("About Naneghat Gramparyatan")} title={tx(s.aboutTitle)} />
              <p className="-mt-4 text-base leading-relaxed text-muted-foreground">{tx(s.aboutText)}</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {[L("Local homestays & hotels"), L("Village food vendors"), L("Trained local guides"), L("Culture & heritage care")].map((x) => (
                  <li key={x} className="flex items-center gap-2.5 text-sm font-semibold text-deep">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-gold/25 text-earth">
                      <Icon name="check" size={14} />
                    </span>
                    {t(x)}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/about-us" className={btn("primary")}>{more(t("Explore More"))}</Link>
                <Link to="/committee" className={btn("outline")}>{t("Meet the Committee")}</Link>
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* 3. Attractions */}
      {on("attractions") && (
        <Section className="bg-secondary/60">
          <Heading eyebrow={t("Popular Tourist Attractions")} title={t("Places that make Naneghat unforgettable")} sub={t("From the ancient pass to the reverse waterfall — start with these favourites.")} action={<Link to="/destinations" className={btn("outline")}>{more(t("View All Destinations"))}</Link>} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {db.destinations.slice(0, 4).map((d) => (
              <DestinationCard key={d.id} d={d} />
            ))}
          </div>
        </Section>
      )}

      {/* 4. Hotels */}
      {on("hotels") && (
        <Section>
          <Heading eyebrow={t("Featured Hotels & Homestays")} title={t("Stay with local hosts")} sub={t("Samiti-approved homestays, cottages and farm stays close to the pass.")} action={<Link to="/stay-hotels" className={btn("outline")}>{more(t("View All Stays"))}</Link>} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.slice(0, 3).map((h) => (
              <HotelCard key={h.id} h={h} />
            ))}
          </div>
        </Section>
      )}

      {/* 5. Food */}
      {on("food") && (
        <Section className="bg-secondary/60">
          <Heading eyebrow={t("Authentic Local Food")} title={t("The taste of a Maharashtrian village kitchen")} sub={t("Order ahead from local vendors and pick up hot food when you arrive.")} action={<Link to="/local-food" className={btn("outline")}>{more(t("View Full Menu"))}</Link>} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {foods.slice(0, 4).map((f) => (
              <FoodCard key={f.id} f={f} />
            ))}
          </div>
        </Section>
      )}

      {/* 6. Adventure */}
      {on("adventure") && (
        <section className="topo bg-deep py-16 text-cream md:py-24">
          <div className="container-x grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Heading light eyebrow={t("Trekking & Adventure Experiences")} title={t("Climb the old trade route, stand above the clouds")} sub={t("Guided treks for every level — from gentle nature walks to the steep rock steps of Jivdhan fort.")} />
              <ul className="-mt-2 space-y-4">
                {(
                  [
                    ["mountain", L("Naneghat pass trek"), L("Moderate · 6–7 hours · ancient stone steps")],
                    ["shield", L("Jivdhan fort climb"), L("Hard · rock-cut steps · guided with safety support")],
                    ["leaf", L("Forest & plateau walks"), L("Easy · birds, wildflowers and wide valley views")],
                  ] as const
                ).map(([icon, title, text]) => (
                  <li key={title} className="flex gap-4 rounded-2xl bg-cream/8 p-4 ring-1 ring-cream/10">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold text-night">
                      <Icon name={icon} />
                    </span>
                    <span>
                      <span className="block font-semibold">{t(title)}</span>
                      <span className="block text-sm text-cream/75">{t(text)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link to="/trekking-tours" className={btn("gold", "md", "mt-8")}>{more(t("Explore Treks"))}</Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Img src="img:trek" alt={t("Trekkers climbing to the pass")} className="aspect-[3/4] w-full rounded-3xl shadow-lift" />
              <div className="grid gap-4 pt-10">
                <Img src="img:jivdhan" alt={t("Jivdhan fort")} className="aspect-square w-full rounded-3xl shadow-lift" />
                <Img src="img:naturewalk" alt={t("Forest nature walk")} className="aspect-square w-full rounded-3xl shadow-lift" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. Packages */}
      {on("packages") && (
        <Section>
          <Heading eyebrow={t("Popular Tour Packages")} title={t("Ready-made experiences with local guides")} action={<Link to="/trekking-tours" className={btn("outline")}>{more(t("View All Packages"))}</Link>} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.slice(0, 3).map((p) => (
              <PackageCard key={p.id} p={p} />
            ))}
          </div>
        </Section>
      )}

      {/* 8. Why visit */}
      {on("why") && (
        <Section className="bg-secondary/60">
          <Heading center eyebrow={t("Why Visit Naneghat?")} title={t("Six reasons to plan your trip")} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <div key={w.title} className="rounded-3xl border bg-card p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-gold">
                  <Icon name={w.icon} size={22} />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-deep">{t(w.title)}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{t(w.text)}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/explore-naneghat" className={btn("primary")}>{more(t("Explore Naneghat"))}</Link>
          </div>
        </Section>
      )}

      {/* 9. Village experiences */}
      {on("village") && (
        <Section>
          <Heading eyebrow={t("Local Village Experiences")} title={t("Live a day of village life")} sub={t("Hands-on experiences hosted by village families.")} action={<Link to="/package-details/$id" params={{ id: "p4" }} className={btn("outline")}>{more(t("Explore More"))}</Link>} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VILLAGE.map((v) => (
              <div key={v.title} className="group overflow-hidden rounded-3xl border bg-card shadow-soft">
                <div className="aspect-[4/3] overflow-hidden">
                  <Img src={v.image} alt={t(v.title)} className="h-full w-full transition duration-700 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-deep">{t(v.title)}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t(v.text)}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* 10. Reviews */}
      {on("reviews") && featuredReviews.length > 0 && (
        <Section className="bg-secondary/60">
          <Heading eyebrow={t("Customer Reviews & Testimonials")} title={t("What our guests say")} action={<Link to="/reviews" className={btn("outline")}>{more(t("View All Reviews"))}</Link>} />
          <div className="grid gap-6 md:grid-cols-3">
            {featuredReviews.map((r) => (
              <ReviewCard key={r.id} r={r} />
            ))}
          </div>
        </Section>
      )}

      {/* 11. Gallery */}
      {on("gallery") && (
        <Section>
          <Heading eyebrow={t("Gallery – Nature, Culture & Tourism")} title={t("Naneghat in pictures")} action={<Link to="/gallery" className={btn("outline")}>{more(t("View Full Gallery"))}</Link>} />
          <div className="grid auto-rows-[9rem] grid-cols-2 gap-3 md:auto-rows-[12rem] md:grid-cols-4">
            {gallery.map((g, i) => (
              <Link key={g.id} to="/gallery" className={"group relative overflow-hidden rounded-3xl " + (i === 0 ? "col-span-2 row-span-2" : i === 5 ? "col-span-2" : "")}>
                <Img src={g.image} alt={tx(g.title)} className="h-full w-full transition duration-700 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/80 to-transparent p-3 text-sm font-semibold text-cream opacity-0 transition group-hover:opacity-100">{tx(g.title)}</span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* 12. Partner */}
      {on("partner") && (
        <Section className="bg-secondary/60">
          <Heading center eyebrow={t("Become a Tourism Partner")} title={t("Grow your village business with the Samiti")} sub={t("Register your homestay or food business. Listings go live after Samiti approval.")} />
          <div className="grid gap-6 md:grid-cols-2">
            {(
              [
                ["bed", L("Hotel & homestay owners"), L("List your rooms, manage prices and availability, and receive booking requests."), "/hotel-registration", L("Register your hotel")],
                ["food", L("Food vendors"), L("Show your menu to every visitor and receive food orders before guests arrive."), "/vendor-registration", L("Register as food vendor")],
              ] as const
            ).map(([icon, title, text, to, cta]) => (
              <div key={to} className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-7 shadow-soft sm:flex-row">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gold/25 text-earth">
                  <Icon name={icon} size={26} />
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-deep">{t(title)}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{t(text)}</p>
                  <Link to={to} className={btn("primary", "sm", "mt-4")}>{more(t(cta))}</Link>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* 13. CTA */}
      {on("cta") && (
        <section className="relative isolate overflow-hidden py-20 text-cream md:py-28">
          <Img src="img:viewpoint" alt="" className="absolute inset-0 -z-10 h-full w-full" />
          <div className="absolute inset-0 -z-10 bg-deep/80" />
          <div className="container-x text-center">
            <h2 className="mx-auto max-w-3xl text-3xl font-semibold text-balance md:text-5xl">{t("Plan your visit to Naneghat")}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-cream/85">{t("Book a stay, reserve a trek and order your first village meal — all in one place.")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/stay-hotels" className={btn("gold", "lg")}>{t("Book a Stay")}</Link>
              <Link to="/trekking-tours" className={btn("light", "lg")}>{t("Book a Trek")}</Link>
              <Link to="/contact" className={btn("light", "lg")}>{t("Contact Us")}</Link>
            </div>
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
