import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Badge, Btn, Icon, Img, Stars, StatusBadge, btn, toast } from "@/components/kit";
import { FoodCard, Meta, NotFoundBlock, Section } from "@/components/site/blocks";
import { addToCart } from "@/lib/cart";
import { foodCatLabel } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useDb, useHydrated } from "@/lib/store";

export const Route = createFileRoute("/_site/food-details/$id")({
  head: () => seo("Food Details", "Description, price, vendor and availability of a local Maharashtrian food item near Naneghat."),
  component: FoodDetails,
});

function FoodDetails() {
  const { id } = Route.useParams();
  const { t, tx } = useT();
  const db = useDb();
  const hydrated = useHydrated();
  const [qty, setQty] = useState(1);
  const f = db.foods.find((x) => x.id === id);
  const vendor = db.vendors.find((v) => v.id === f?.vendorId);
  if (!f || !vendor || vendor.status !== "approved" || !vendor.active) {
    if (!hydrated) return <div className="container-x py-32 text-center text-muted-foreground">{t("Loading…")}</div>;
    return (
      <NotFoundBlock title={t("Food item not found")} text={t("This item is not on the menu any more.")}>
        <Link to="/local-food" className={btn("primary")}>{t("View Full Menu")}</Link>
      </NotFoundBlock>
    );
  }
  const others = db.foods.filter((x) => x.vendorId === f.vendorId && x.id !== f.id).slice(0, 4);
  return (
    <>
      <Section className="pt-8 md:pt-12">
        <nav className="mb-5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link to="/local-food" className="hover:text-primary">{t("Local Food")}</Link>
          <Icon name="right" size={14} /> <span className="truncate font-semibold text-deep">{tx(f.name)}</span>
        </nav>
        <div className="grid gap-10 lg:grid-cols-2">
          <Img src={f.image} alt={tx(f.name)} eager className="aspect-[4/3] w-full rounded-3xl shadow-lift" />
          <div>
            <Badge className="bg-secondary text-secondary-foreground">{t(foodCatLabel(f.category))}</Badge>
            <h1 className="mt-3 text-3xl font-semibold text-deep md:text-4xl">{tx(f.name)}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <Stars value={f.rating} />
              <StatusBadge status={f.available ? "available" : "unavailable"} />
            </div>
            <p className="mt-5 leading-relaxed text-muted-foreground">{tx(f.description)}</p>
            <p className="mt-6 font-display text-4xl font-semibold text-primary">{inr(f.price)}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border bg-card">
                <button type="button" aria-label={t("Decrease quantity")} onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary"><Icon name="minus" size={16} /></button>
                <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
                <button type="button" aria-label={t("Increase quantity")} onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary"><Icon name="plus" size={16} /></button>
              </div>
              <Btn disabled={!f.available} onClick={() => { addToCart(f.id, qty); toast.success(t("Added to cart")); }}>
                <Icon name="cart" size={16} /> {t("Add to cart")} · {inr(f.price * qty)}
              </Btn>
              <Link to="/food-cart" className={btn("outline")}>{t("View cart")}</Link>
            </div>
            <div className="mt-8 rounded-3xl border bg-card p-5 shadow-soft">
              <p className="text-xs font-semibold tracking-wide text-earth uppercase">{t("Prepared by")}</p>
              <div className="mt-2 flex items-center gap-4">
                <Img src={vendor.image} alt={tx(vendor.name)} className="h-16 w-16 rounded-2xl" />
                <div className="min-w-0">
                  <p className="font-semibold text-deep">{tx(vendor.name)}</p>
                  <p className="text-sm text-muted-foreground">{tx(vendor.description)}</p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    <Meta icon="pin">{tx(vendor.address)}</Meta>
                    <Meta icon="user">{vendor.ownerName}</Meta>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>
      {others.length > 0 && (
        <Section className="bg-secondary/60">
          <h2 className="mb-6 text-2xl font-semibold text-deep">{t("More from this vendor")}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((x) => (
              <FoodCard key={x.id} f={x} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
