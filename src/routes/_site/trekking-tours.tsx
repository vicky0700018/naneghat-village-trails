import { createFileRoute } from "@tanstack/react-router";
import { Empty, Icon, L, Select, type IconName } from "@/components/kit";
import { Heading, PackageCard, PageHero, SeasonNote, Section } from "@/components/site/blocks";
import { useT } from "@/lib/i18n";
import { strs } from "@/lib/search";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/trekking-tours")({
  validateSearch: (s: Record<string, unknown>) => strs(s, ["level", "sort"] as const),
  head: () => seo("Trekking & Tour Packages", "Book guided Naneghat treks, the Jivdhan fort trek, nature walks, village cultural experiences, family weekends and photography tours."),
  component: Tours,
});

const LEVELS = [
  { id: "", label: L("All levels") },
  { id: "easy", label: L("Easy") },
  { id: "moderate", label: L("Moderate") },
  { id: "hard", label: L("Hard") },
];
const SAFETY: { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: L("Local trained guides"), text: L("Every group is led by a guide from the village who knows the terrain.") },
  { icon: "heart", title: L("First-aid support"), text: L("Guides carry a basic first-aid kit and know the nearest help points.") },
  { icon: "users", title: L("Small groups"), text: L("Group sizes are limited so that everyone is looked after.") },
  { icon: "leaf", title: L("Leave no trace"), text: L("Carry your litter back and respect the caves, forts and forest.") },
];

function Tours() {
  const { t } = useT();
  const db = useDb();
  const { level, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  const list = db.packages
    .filter((p) => p.active)
    .filter((p) => !level || p.difficulty === level)
    .sort((a, b) => (sort === "price" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : 0));
  return (
    <>
      <PageHero image="img:trek" eyebrow={t("Trekking & Tours")} title={t("Guided treks and tour packages")} subtitle={t("Walk with people who grew up on these trails.")} />
      <Section>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {LEVELS.map((l) => (
              <button key={l.id} type="button" onClick={() => navigate({ to: ".", search: (p) => ({ ...(p.sort ? { sort: p.sort } : {}), ...(l.id ? { level: l.id } : {}) }), resetScroll: false })} className={cn("rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition", (level ?? "") === l.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50")}>
                {t(l.label)}
              </button>
            ))}
          </div>
          <Select aria-label={t("Sort by")} className="sm:w-52" value={sort ?? ""} onChange={(e) => navigate({ to: ".", search: (p) => ({ ...(p.level ? { level: p.level } : {}), ...(e.target.value ? { sort: e.target.value } : {}) }), resetScroll: false })}>
            <option value="">{t("Recommended")}</option>
            <option value="price">{t("Price: low to high")}</option>
            <option value="price-desc">{t("Price: high to low")}</option>
          </Select>
        </div>
        {list.length === 0 ? (
          <Empty icon="mountain" title={t("No packages found")} text={t("Try a different difficulty level.")} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <PackageCard key={p.id} p={p} />
            ))}
          </div>
        )}
        <div className="mt-10">
          <SeasonNote />
        </div>
      </Section>
      <Section className="bg-secondary/60">
        <Heading center eyebrow={t("Safety first")} title={t("How we run our treks")} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SAFETY.map((s) => (
            <div key={s.title} className="rounded-3xl border bg-card p-6 text-center shadow-soft">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary text-gold"><Icon name={s.icon} size={22} /></span>
              <h3 className="mt-4 font-semibold text-deep">{t(s.title)}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t(s.text)}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
