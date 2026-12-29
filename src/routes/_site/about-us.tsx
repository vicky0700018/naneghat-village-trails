import { Link, createFileRoute } from "@tanstack/react-router";
import { Badge, Icon, Img, L, btn, type IconName } from "@/components/kit";
import { Heading, PageHero, Section } from "@/components/site/blocks";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/_site/about-us")({
  head: () => seo("About Us", "Naneghat Gramparyatan Samiti is a village committee promoting sustainable tourism, local hotels, food vendors, culture and employment at Naneghat."),
  component: About,
});

const PILLARS: { icon: IconName; title: string; text: string }[] = [
  { icon: "home", title: L("Purpose of village tourism"), text: L("To welcome visitors in a way that shares the real life of the village and keeps the benefits within it.") },
  { icon: "users", title: L("Local community development"), text: L("A share of tourism income is directed towards village needs such as paths, water, cleanliness and signboards.") },
  { icon: "bed", title: L("Promoting local hotels and food vendors"), text: L("Every homestay and food vendor on this platform is a local family business approved by the Samiti.") },
  { icon: "compass", title: L("Preserving local culture and heritage"), text: L("We protect the caves, the old trade route, festivals, folk arts and traditional food.") },
  { icon: "heart", title: L("Supporting local employment"), text: L("Guides, cooks, drivers, hosts and artisans from the village find dignified work close to home.") },
  { icon: "leaf", title: L("Sustainable tourism"), text: L("Limited group sizes, no-litter trails and respect for forest and wildlife keep Naneghat beautiful.") },
];

function About() {
  const { t, tx } = useT();
  const db = useDb();
  const members = db.committee.filter((m) => m.active).sort((a, b) => a.order - b.order);
  const stats = [
    [members.length, t("Committee members")],
    [db.hotels.filter((h) => h.status === "approved").length, t("Partner stays")],
    [db.vendors.filter((v) => v.status === "approved").length, t("Food vendors")],
    [db.packages.filter((p) => p.active).length, t("Guided experiences")],
  ] as const;
  return (
    <>
      <PageHero image="img:village" eyebrow={t("About Us")} title={t("Naneghat Gramparyatan Samiti")} subtitle={t("A village committee working for responsible, community-led tourism.")} />
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Heading eyebrow={t("Who we are")} title={tx(db.settings.aboutTitle)} />
            <p className="-mt-4 leading-relaxed text-muted-foreground">{tx(db.settings.aboutText)}</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">{t("The Samiti registers and approves local hotels, homestays and food vendors, trains village guides, sets fair prices and looks after the heritage and natural surroundings of the pass.")}</p>
            <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map(([n, label]) => (
                <div key={label} className="rounded-2xl bg-secondary/70 p-4 text-center">
                  <dt className="font-display text-3xl font-semibold text-primary">{n}</dt>
                  <dd className="text-xs font-semibold text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Img src="img:culture" alt={t("Village cultural evening")} className="aspect-[3/4] w-full rounded-3xl shadow-lift" />
            <div className="grid gap-4 pt-8">
              <Img src="img:farming" alt={t("Villagers working in paddy fields")} className="aspect-square w-full rounded-3xl shadow-soft" />
              <Img src="img:hotel1" alt={t("A village homestay")} className="aspect-square w-full rounded-3xl shadow-soft" />
            </div>
          </div>
        </div>
      </Section>
      <Section className="bg-secondary/60">
        <Heading center eyebrow={t("What we work for")} title={t("Our purpose")} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title} className="rounded-3xl border bg-card p-6 shadow-soft">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/25 text-earth"><Icon name={p.icon} size={22} /></span>
              <h3 className="mt-4 text-lg font-semibold text-deep">{t(p.title)}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{t(p.text)}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <Heading eyebrow={t("Our committee")} title={t("The people behind the Samiti")} sub={t("Sample details are shown until the actual member information is provided.")} action={<Link to="/committee" className={btn("outline")}>{t("View all members")} <Icon name="arrow" size={16} /></Link>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {members.slice(0, 5).map((m) => (
            <div key={m.id} className="rounded-3xl border bg-card p-5 text-center shadow-soft">
              {m.photo ? <Img src={m.photo} alt={m.name} className="mx-auto h-20 w-20 rounded-full" /> : <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary font-display text-2xl font-semibold text-gold">{m.order}</span>}
              <p className="mt-3 font-semibold text-deep">{m.name}</p>
              <p className="text-sm text-earth">{tx(m.designation)}</p>
              <Badge className="mt-2 bg-warning/18 text-earth">{t("Sample")}</Badge>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
