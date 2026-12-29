import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Empty, Icon, Input, Select, btn } from "@/components/kit";
import { FoodCard, PageHero, Section } from "@/components/site/blocks";
import { FOOD_CATS } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { cartTotal } from "@/lib/logic";
import { strs } from "@/lib/search";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/local-food")({
  validateSearch: (s: Record<string, unknown>) => strs(s, ["cat", "sort"] as const),
  head: () => seo("Local Food & Restaurants", "Order authentic Maharashtrian village food near Naneghat — thali, pithla bhakri, zunka bhakri, thecha, snacks, pickles, sweets and local drinks."),
  component: LocalFood,
});

function LocalFood() {
  const { t } = useT();
  const db = useDb();
  const { cat, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState("");
  const [onlyAvail, setOnlyAvail] = useState(false);
  const live = new Set(db.vendors.filter((v) => v.status === "approved" && v.active).map((v) => v.id));
  const foods = db.foods
    .filter((f) => live.has(f.vendorId))
    .filter((f) => !cat || f.category === cat)
    .filter((f) => !onlyAvail || f.available)
    .filter((f) => (f.name.en + " " + f.name.mr + " " + f.description.en).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (sort === "price" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : b.rating - a.rating));
  const count = db.cart.reduce((n, l) => n + l.qty, 0);
  const chip = "rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition";

  return (
    <>
      <PageHero image="img:thali" eyebrow={t("Local Food & Restaurants")} title={t("Authentic Maharashtrian village food")} subtitle={t("Cooked by local families and women's self-help groups. Order ahead for pickup, or delivery within the village area.")} />
      <Section>
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          <button type="button" onClick={() => navigate({ to: ".", search: (p) => ({ ...(p.sort ? { sort: p.sort } : {}) }), resetScroll: false })} className={cn(chip, !cat ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50")}>
            {t("All")}
          </button>
          {FOOD_CATS.map((c) => (
            <button key={c.id} type="button" onClick={() => navigate({ to: ".", search: (p) => ({ ...p, cat: c.id }), resetScroll: false })} className={cn(chip, cat === c.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50")}>
              {t(c.label)}
            </button>
          ))}
        </div>
        <div className="mb-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-center">
          <label className="relative block">
            <span className="sr-only">{t("Search food")}</span>
            <Icon name="search" className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search food")} className="pl-10" />
          </label>
          <Select aria-label={t("Sort by")} value={sort ?? "rating"} onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, sort: e.target.value }), resetScroll: false })}>
            <option value="rating">{t("Top rated")}</option>
            <option value="price">{t("Price: low to high")}</option>
            <option value="price-desc">{t("Price: high to low")}</option>
          </Select>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className="h-4 w-4 accent-(--forest)" checked={onlyAvail} onChange={(e) => setOnlyAvail(e.target.checked)} />
            {t("Available now")}
          </label>
        </div>
        {foods.length === 0 ? (
          <Empty icon="food" title={t("No food items found")} text={t("Try a different category or search.")}>
            <Btn variant="outline" onClick={() => { setQ(""); setOnlyAvail(false); navigate({ to: ".", search: {} }); }}>{t("Clear filters")}</Btn>
          </Empty>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {foods.map((f) => (
              <FoodCard key={f.id} f={f} />
            ))}
          </div>
        )}
      </Section>
      {count > 0 && (
        <div className="sticky bottom-4 z-30 mx-auto mb-4 w-fit max-w-[calc(100%-5rem)] -translate-x-6 sm:translate-x-0">
          <Link to="/food-cart" className={btn("gold", "lg", "shadow-lift")}>
            <Icon name="cart" /> {count} {t("item(s)")} · {inr(cartTotal(db.cart, db.foods, false))} · {t("View cart")}
          </Link>
        </div>
      )}
    </>
  );
}
