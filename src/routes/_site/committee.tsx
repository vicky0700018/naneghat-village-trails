import { Link, createFileRoute } from "@tanstack/react-router";
import { Badge, DemoNote, Empty, Icon, Img, btn } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/_site/committee")({
  head: () => seo("Committee Members", "Meet the ten-member management committee of the Naneghat Gramparyatan Samiti."),
  component: Committee,
});

function Committee() {
  const { t, tx } = useT();
  const db = useDb();
  const members = db.committee.filter((m) => m.active).sort((a, b) => a.order - b.order);
  return (
    <>
      <PageHero image="img:culture" eyebrow={t("Committee Members")} title={t("Management committee")} subtitle={t("The ten members of the Naneghat Gramparyatan Samiti who guide this initiative.")} />
      <Section>
        <div className="mb-8">
          <DemoNote>{t("Names, photographs and contact details on this page are sample information and will be replaced with the actual committee details.")}</DemoNote>
        </div>
        {members.length === 0 ? (
          <Empty icon="users" title={t("Committee details will be published soon")} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {members.map((m) => (
              <article key={m.id} className="group overflow-hidden rounded-3xl border bg-card text-center shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="topo relative bg-deep px-5 pt-8 pb-12">
                  <Badge className="absolute top-3 right-3 bg-gold text-night">{t("Sample")}</Badge>
                </div>
                <div className="-mt-12 px-5 pb-6">
                  {m.photo ? (
                    <Img src={m.photo} alt={m.name} className="mx-auto h-24 w-24 rounded-full border-4 border-card shadow-soft" />
                  ) : (
                    <span aria-label={t("Photograph placeholder")} className="mx-auto grid h-24 w-24 place-items-center rounded-full border-4 border-card bg-secondary text-primary shadow-soft">
                      <Icon name="user" size={40} />
                    </span>
                  )}
                  <h2 className="mt-3 text-lg font-semibold text-deep">{m.name}</h2>
                  <p className="text-sm font-semibold text-earth">{tx(m.designation)}</p>
                  <p className="mt-3 text-sm text-muted-foreground">{tx(m.intro)}</p>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <Link to="/about-us" className={btn("outline")}>{t("About the Samiti")}</Link>
          <Link to="/contact" className={btn("primary")}>{t("Contact Us")}</Link>
        </div>
      </Section>
    </>
  );
}
