import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Icon, Img, StatusBadge, btn } from "@/components/kit";
import { NotFoundBlock, SeasonNote, Section } from "@/components/site/blocks";
import { Panel, Row } from "@/components/site/booking";
import { fmtDate, inr, todayIso } from "@/lib/format";
import { lines, useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useDb, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/package-details/$id")({
  head: () => seo("Package Details", "Itinerary, duration, difficulty, price, meeting point and available dates for a Naneghat trek or tour package."),
  component: PackageDetails,
});

function PackageDetails() {
  const { id } = Route.useParams();
  const { t, tx, lang } = useT();
  const db = useDb();
  const hydrated = useHydrated();
  const [shot, setShot] = useState(0);
  const p = db.packages.find((x) => x.id === id && x.active);
  if (!p) {
    if (!hydrated) return <div className="container-x py-32 text-center text-muted-foreground">{t("Loading…")}</div>;
    return (
      <NotFoundBlock title={t("Package not found")} text={t("This package is not offered any more.")}>
        <Link to="/trekking-tours" className={btn("primary")}>{t("View All Packages")}</Link>
      </NotFoundBlock>
    );
  }
  const today = todayIso();
  const dates = p.dates.filter((d) => d >= today).sort();
  const shots = p.images.length ? p.images : [""];
  const booked = (date: string) => db.tourBookings.filter((b) => b.packageId === p.id && b.date === date && (b.status === "pending" || b.status === "confirmed")).reduce((n, b) => n + b.participants, 0);
  return (
    <Section className="pt-8 md:pt-12">
      <nav className="mb-5 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link to="/trekking-tours" className="hover:text-primary">{t("Trekking & Tours")}</Link>
        <Icon name="right" size={14} /> <span className="truncate font-semibold text-deep">{tx(p.name)}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-8">
          <div>
            <Img src={shots[shot]} alt={tx(p.name)} eager className="aspect-[16/9] w-full rounded-3xl shadow-lift" />
            {shots.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto">
                {shots.map((s, i) => (
                  <button key={i} type="button" onClick={() => setShot(i)} aria-label={t("Photo") + " " + (i + 1)} className={cn("h-16 w-24 shrink-0 overflow-hidden rounded-2xl ring-2 transition", i === shot ? "ring-gold" : "ring-transparent opacity-75 hover:opacity-100")}>
                    <Img src={s} alt="" className="h-full w-full" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold text-deep md:text-4xl">{tx(p.name)}</h1>
              <StatusBadge status={p.difficulty} />
            </div>
            <p className="mt-4 leading-relaxed text-muted-foreground">{tx(p.description)}</p>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["clock", t("Duration"), tx(p.duration)],
                ["mountain", t("Difficulty level"), t(p.difficulty === "easy" ? "Easy" : p.difficulty === "hard" ? "Hard" : "Moderate")],
                ["users", t("Maximum group size"), String(p.maxGroup)],
                ["card", t("Price per person"), inr(p.price)],
              ] as const
            ).map(([icon, label, value]) => (
              <div key={label} className="rounded-2xl border bg-card p-4 shadow-soft">
                <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-earth uppercase"><Icon name={icon} size={13} /> {label}</dt>
                <dd className="mt-1 font-semibold text-deep">{value}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h2 className="mb-3 text-xl font-semibold text-deep">{t("Included activities")}</h2>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {lines(tx(p.activities)).map((a) => (
                <li key={a} className="flex items-start gap-2.5 rounded-2xl bg-secondary/70 p-3 text-sm font-medium">
                  <Icon name="check" size={16} className="mt-0.5 text-success" /> {a}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border bg-card p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-deep"><Icon name="pin" className="text-earth" /> {t("Meeting point")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{tx(p.meetingPoint)}</p>
          </div>
          <SeasonNote />
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Panel>
            <p className="text-sm text-muted-foreground">
              <span className="font-display text-4xl font-semibold text-primary">{inr(p.price)}</span> / {t("person")}
            </p>
            <h2 className="mt-5 mb-2 text-sm font-semibold tracking-wide text-earth uppercase">{t("Available dates")}</h2>
            {dates.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("No upcoming dates right now. Please contact the Samiti.")}</p>
            ) : (
              <ul className="space-y-2">
                {dates.slice(0, 6).map((d) => {
                  const left = Math.max(0, p.maxGroup - booked(d));
                  return (
                    <li key={d}>
                      {left > 0 ? (
                        <Link to="/tour-booking" search={{ pkg: p.id, date: d }} className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-sm transition hover:border-gold hover:bg-gold/10">
                          <span className="flex items-center gap-2 font-semibold"><Icon name="calendar" size={15} className="text-earth" /> {fmtDate(d, lang)}</span>
                          <span className="text-xs font-semibold text-success">{left} {t("seats left")}</span>
                        </Link>
                      ) : (
                        <span className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-sm opacity-60">
                          <span className="flex items-center gap-2 font-semibold"><Icon name="calendar" size={15} /> {fmtDate(d, lang)}</span>
                          <span className="text-xs font-semibold text-destructive">{t("Full")}</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <dl className="mt-4 divide-y border-t">
              <Row label={t("Duration")}>{tx(p.duration)}</Row>
              <Row label={t("Maximum group size")}>{p.maxGroup}</Row>
            </dl>
            <Link to="/tour-booking" search={{ pkg: p.id }} className={btn("gold", "md", "mt-5 w-full")}>{t("Book this package")}</Link>
          </Panel>
        </aside>
      </div>
    </Section>
  );
}
