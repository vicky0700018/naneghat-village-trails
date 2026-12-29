import { Link, createFileRoute } from "@tanstack/react-router";
import { Icon, Img, L, btn, type IconName } from "@/components/kit";
import { Heading, PageHero, SeasonNote, Section } from "@/components/site/blocks";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/_site/explore-naneghat")({
  head: () => seo("Explore Naneghat", "History, seasons, how to reach and what to do at Naneghat — the ancient mountain pass in the Sahyadri of Maharashtra."),
  component: Explore,
});

const FACTS: { icon: IconName; label: string; value: string }[] = [
  { icon: "pin", label: L("Where"), value: L("Sahyadri (Western Ghats), Junnar taluka, Pune district") },
  { icon: "mountain", label: L("Known for"), value: L("Ancient trade pass, caves, inscriptions, reverse waterfall") },
  { icon: "calendar", label: L("Best season"), value: L("June to February") },
  { icon: "clock", label: L("Ideal trip"), value: L("1 to 2 days") },
];
const SEASONS = [
  { name: L("Monsoon (June – September)"), text: L("Lush green slopes, clouds through the pass and the reverse waterfall. Trails are slippery; go with a guide."), tone: "bg-success/12" },
  { name: L("Winter (October – February)"), text: L("Clear skies, cool mornings and the best views. Ideal for treks, photography and stargazing."), tone: "bg-info/12" },
  { name: L("Summer (March – May)"), text: L("Hot and dry by day. Visit early morning or evening and enjoy quiet village stays."), tone: "bg-warning/15" },
];
const REACH = [
  { title: L("From Pune"), text: L("Drive via Narayangaon and Junnar to Ghatghar and on to the Naneghat plateau. Roughly 3–4 hours by road.") },
  { title: L("From Mumbai"), text: L("Drive via Kalyan and Murbad towards Malshej Ghat to the trek base, or continue via Malshej and Junnar to reach the plateau by road.") },
  { title: L("By public transport"), text: L("State transport buses run to Junnar and along the Kalyan–Malshej road. Local vehicles connect onward; timings vary, so confirm locally.") },
];
const TODO: { icon: IconName; text: string }[] = [
  { icon: "mountain", text: L("Trek the old stone-stepped trade route") },
  { icon: "compass", text: L("See the caves and ancient inscriptions") },
  { icon: "camera", text: L("Photograph sunrise over the Konkan valley") },
  { icon: "home", text: L("Stay in a village homestay") },
  { icon: "food", text: L("Eat pithla bhakri cooked on a chulha") },
  { icon: "leaf", text: L("Walk the plateau meadows and forest trails") },
];

function Explore() {
  const { t, tx } = useT();
  const db = useDb();
  return (
    <>
      <PageHero image="img:pass" eyebrow={t("Explore Naneghat")} title={t("The ancient gateway between the Konkan and the Deccan")} subtitle={t("A mountain pass, a two-thousand-year-old trade route and a living village landscape.")} />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <Heading eyebrow={t("The story")} title={t("A pass carved by traders and time")} />
            <div className="-mt-4 space-y-4 leading-relaxed text-muted-foreground">
              <p>{t("Naneghat is a mountain pass in the Sahyadri range near Junnar. In ancient times it was one of the main routes linking the sea ports of the Konkan coast with the towns of the Deccan plateau.")}</p>
              <p>{t("Rock-cut caves beside the pass hold ancient Brahmi inscriptions from the Satavahana period, and a large stone pot nearby is traditionally believed to have been used for collecting toll from traders — the name is often explained as 'coin pass'.")}</p>
              <p>{t("Today the villages around the pass welcome visitors with homestays, local food and guided walks, managed together by the Naneghat Gramparyatan Samiti.")}</p>
            </div>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {FACTS.map((f) => (
                <div key={f.label} className="flex gap-3 rounded-2xl border bg-card p-4 shadow-soft">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                    <Icon name={f.icon} />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-earth uppercase">{t(f.label)}</dt>
                    <dd className="text-sm font-semibold text-deep">{t(f.value)}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <div className="grid grid-cols-2 gap-4 self-start">
            <Img src="img:traderoute" alt={t("Ancient stone steps of the trade route")} className="col-span-2 aspect-[16/10] w-full rounded-3xl shadow-lift" />
            <Img src="img:caves" alt={t("Rock-cut caves at Naneghat")} className="aspect-square w-full rounded-3xl shadow-soft" />
            <Img src="img:waterfall" alt={t("Reverse waterfall in the monsoon")} className="aspect-square w-full rounded-3xl shadow-soft" />
          </div>
        </div>
      </Section>

      <Section className="bg-secondary/60">
        <Heading eyebrow={t("Seasons")} title={t("When to visit")} />
        <div className="grid gap-5 md:grid-cols-3">
          {SEASONS.map((s) => (
            <div key={s.name} className={"rounded-3xl border p-6 " + s.tone}>
              <h3 className="text-lg font-semibold text-deep">{t(s.name)}</h3>
              <p className="mt-2 text-sm text-foreground/80">{t(s.text)}</p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <SeasonNote />
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <Heading eyebrow={t("Getting here")} title={t("How to reach Naneghat")} />
            <ol className="-mt-2 space-y-4">
              {REACH.map((r, i) => (
                <li key={r.title} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-display font-semibold text-gold">{i + 1}</span>
                  <div>
                    <h3 className="font-semibold text-deep">{t(r.title)}</h3>
                    <p className="text-sm text-muted-foreground">{t(r.text)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <a href={db.settings.mapUrl} target="_blank" rel="noreferrer" className={btn("outline", "md", "mt-6")}>
              <Icon name="pin" size={16} /> {t("Open in Maps")}
            </a>
          </div>
          <div>
            <Heading eyebrow={t("Things to do")} title={t("Make the most of your visit")} />
            <ul className="-mt-2 grid gap-3 sm:grid-cols-2">
              {TODO.map((x) => (
                <li key={x.text} className="flex items-center gap-3 rounded-2xl border bg-card p-4 text-sm font-semibold text-deep shadow-soft">
                  <Icon name={x.icon} className="text-earth" /> {t(x.text)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section className="bg-secondary/60">
        <Heading eyebrow={t("Where to go")} title={t("Destinations around the pass")} action={<Link to="/destinations" className={btn("outline")}>{t("View All Destinations")} <Icon name="arrow" size={16} /></Link>} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {db.destinations.map((d) => (
            <Link key={d.id} to="/destinations" search={{ view: d.id }} className="group flex items-center gap-4 rounded-2xl border bg-card p-3 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
              <Img src={d.image} alt={tx(d.name)} className="h-16 w-20 shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-deep">{tx(d.name)}</span>
                <span className="block truncate text-xs text-muted-foreground">{tx(d.bestTime)}</span>
              </span>
              <Icon name="right" className="text-earth transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/stay-hotels" className={btn("primary")}>{t("Find a stay")}</Link>
          <Link to="/trekking-tours" className={btn("gold")}>{t("Book a Trek")}</Link>
        </div>
      </Section>
    </>
  );
}
