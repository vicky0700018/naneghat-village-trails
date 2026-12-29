import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Badge, Btn, Empty, Icon, Img, Input, Modal, btn } from "@/components/kit";
import { PageHero, SeasonNote, Section } from "@/components/site/blocks";
import { lines, useT } from "@/lib/i18n";
import { strs } from "@/lib/search";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";
import type { Destination } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/destinations")({
  validateSearch: (s: Record<string, unknown>) => strs(s, ["view"] as const),
  head: () => seo("Tourist Destinations", "Naneghat pass, the ancient trade route, the reverse waterfall, Jivdhan fort, caves and Sahyadri viewpoints — with timings, travel tips and things to experience."),
  component: Destinations,
});

function Detail({ d }: { d: Destination }) {
  const { t, tx } = useT();
  const shots = d.gallery.length ? d.gallery : [d.image];
  const [shot, setShot] = useState(0);
  useEffect(() => setShot(0), [d.id]);
  const info = [
    ["pin", t("Location"), tx(d.location)],
    ["calendar", t("Best time to visit"), tx(d.bestTime)],
    ["clock", t("Estimated visiting duration"), tx(d.duration)],
  ] as const;
  return (
    <div className="space-y-5">
      <div>
        <Img src={shots[shot]} alt={tx(d.name)} className="aspect-[16/9] w-full rounded-2xl" />
        {shots.length > 1 && (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {shots.map((g, i) => (
              <button key={i} type="button" onClick={() => setShot(i)} aria-label={t("Photo") + " " + (i + 1)} className={cn("h-14 w-20 shrink-0 overflow-hidden rounded-xl ring-2 transition", i === shot ? "ring-gold" : "ring-transparent opacity-70 hover:opacity-100")}>
                <Img src={g} alt="" className="h-full w-full" />
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="leading-relaxed text-muted-foreground">{tx(d.description)}</p>
      <dl className="grid gap-3 sm:grid-cols-3">
        {info.map(([icon, label, value]) => (
          <div key={label} className="rounded-2xl bg-secondary/70 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-earth uppercase">
              <Icon name={icon} size={13} /> {label}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-deep">{value}</dd>
          </div>
        ))}
      </dl>
      <div>
        <h3 className="font-semibold text-deep">{t("Travel information")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{tx(d.travel)}</p>
      </div>
      <div>
        <h3 className="font-semibold text-deep">{t("Things to experience")}</h3>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {lines(tx(d.experiences)).map((x) => (
            <li key={x} className="flex items-start gap-2 text-sm">
              <Icon name="check" size={16} className="mt-0.5 text-success" /> {x}
            </li>
          ))}
        </ul>
      </div>
      <SeasonNote />
    </div>
  );
}

function Destinations() {
  const { t, tx } = useT();
  const db = useDb();
  const { view } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState("");
  const list = db.destinations.filter((d) => (d.name.en + " " + d.name.mr + " " + d.location.en).toLowerCase().includes(q.trim().toLowerCase()));
  const current = db.destinations.find((d) => d.id === view);
  const open = (id?: string) => navigate({ to: ".", search: id ? { view: id } : {}, resetScroll: false });

  return (
    <>
      <PageHero image="img:viewpoint" eyebrow={t("Tourist Destinations")} title={t("Seven places to experience around Naneghat")} subtitle={t("Heritage, mountains, waterfalls and village life — each with practical visiting information.")} />
      <Section>
        <div className="mb-8 grid gap-4 md:grid-cols-[minmax(0,1fr)_20rem] md:items-center">
          <SeasonNote />
          <label className="relative block">
            <span className="sr-only">{t("Search destinations")}</span>
            <Icon name="search" className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search destinations")} className="pl-10" />
          </label>
        </div>
        {list.length === 0 ? (
          <Empty title={t("No destinations found")} text={t("Try a different search.")}>
            <Btn variant="outline" onClick={() => setQ("")}>{t("Clear search")}</Btn>
          </Empty>
        ) : (
          <div className="space-y-8">
            {list.map((d, i) => (
              <article key={d.id} className="group grid overflow-hidden rounded-3xl border bg-card shadow-soft transition hover:shadow-lift md:grid-cols-2">
                <button type="button" onClick={() => open(d.id)} aria-label={tx(d.name)} className={cn("relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-80", i % 2 === 1 && "md:order-2")}>
                  <Img src={d.image} alt={tx(d.name)} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
                  {d.featured && <Badge className="absolute top-4 left-4 bg-gold text-night">{t("Popular")}</Badge>}
                  {d.gallery.length > 1 && (
                    <Badge className="absolute right-4 bottom-4 bg-night/70 text-cream">
                      <Icon name="image" size={12} /> {d.gallery.length}
                    </Badge>
                  )}
                </button>
                <div className="flex flex-col p-6 md:p-8">
                  <h2 className="text-2xl font-semibold text-deep">{tx(d.name)}</h2>
                  <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-muted-foreground">{tx(d.description)}</p>
                  <dl className="mt-5 grid gap-2.5 text-sm">
                    {(
                      [
                        ["pin", t("Location"), tx(d.location)],
                        ["calendar", t("Best time to visit"), tx(d.bestTime)],
                        ["clock", t("Estimated visiting duration"), tx(d.duration)],
                      ] as const
                    ).map(([icon, label, value]) => (
                      <div key={label} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-2">
                        <Icon name={icon} size={16} className="mt-0.5 text-earth" />
                        <div>
                          <dt className="sr-only">{label}</dt>
                          <dd>
                            <span className="font-semibold text-deep">{label}:</span> <span className="text-muted-foreground">{value}</span>
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-auto pt-6">
                    <button type="button" onClick={() => open(d.id)} className={btn("primary", "sm")}>
                      {t("View details")} <Icon name="arrow" size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>
      <Modal open={!!current} onClose={() => open()} title={current ? tx(current.name) : ""} wide>
        {current && <Detail d={current} />}
      </Modal>
    </>
  );
}
