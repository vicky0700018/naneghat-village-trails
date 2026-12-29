import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Empty, Icon, Img, Modal } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { GALLERY_CATS } from "@/lib/catalog";
import { useT } from "@/lib/i18n";
import { strs } from "@/lib/search";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/gallery")({
  validateSearch: (s: Record<string, unknown>) => strs(s, ["cat"] as const),
  head: () => seo("Tourism Gallery", "Photos of Naneghat: Sahyadri landscapes, heritage, village culture, treks, homestays and local food."),
  component: Gallery,
});

function Gallery() {
  const { t, tx } = useT();
  const db = useDb();
  const { cat } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [open, setOpen] = useState<number | null>(null);
  const list = db.gallery.filter((g) => !cat || g.category === cat);
  const cur = open === null ? undefined : list[open];
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + list.length) % list.length));
  const chip = "rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition";
  return (
    <>
      <PageHero image="img:hero" eyebrow={t("Tourism Gallery")} title={t("Naneghat in pictures")} subtitle={t("Nature, culture and tourism moments from the pass and its villages.")} />
      <Section>
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          <button type="button" onClick={() => navigate({ to: ".", search: {}, resetScroll: false })} className={cn(chip, !cat ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50")}>{t("All")}</button>
          {GALLERY_CATS.map((c) => (
            <button key={c.id} type="button" onClick={() => navigate({ to: ".", search: { cat: c.id }, resetScroll: false })} className={cn(chip, cat === c.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50")}>{t(c.label)}</button>
          ))}
        </div>
        {list.length === 0 ? (
          <Empty icon="image" title={t("No photos in this category yet")} />
        ) : (
          <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
            {list.map((g, i) => (
              <button key={g.id} type="button" onClick={() => setOpen(i)} className="group relative mb-4 block w-full overflow-hidden rounded-3xl shadow-soft">
                <Img src={g.image} alt={tx(g.title)} className={cn("w-full transition duration-700 group-hover:scale-105", i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/3]")} />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/85 to-transparent p-4 text-left text-sm font-semibold text-cream">{tx(g.title)}</span>
              </button>
            ))}
          </div>
        )}
      </Section>
      <Modal open={!!cur} onClose={() => setOpen(null)} title={cur ? tx(cur.title) : ""} wide>
        {cur && (
          <div>
            <Img src={cur.image} alt={tx(cur.title)} className="max-h-[65dvh] w-full rounded-2xl object-contain" />
            <div className="mt-4 flex items-center justify-between">
              <button type="button" onClick={() => step(-1)} aria-label={t("Previous photo")} className="grid h-10 w-10 place-items-center rounded-full bg-secondary hover:bg-border"><Icon name="left" /></button>
              <span className="text-sm text-muted-foreground">{(open ?? 0) + 1} / {list.length}</span>
              <button type="button" onClick={() => step(1)} aria-label={t("Next photo")} className="grid h-10 w-10 place-items-center rounded-full bg-secondary hover:bg-border"><Icon name="right" /></button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
