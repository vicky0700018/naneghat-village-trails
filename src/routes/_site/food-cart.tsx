import { Link, createFileRoute } from "@tanstack/react-router";
import { Btn, Empty, Icon, Img, btn, confirmAsk, toast } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { Panel, Row } from "@/components/site/booking";
import { clearCart, setCartQty } from "@/lib/cart";
import { inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { DELIVERY_FEE, cartLines, cartTotal } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/_site/food-cart")({
  head: () => noindex("Food Cart"),
  component: FoodCart,
});

function FoodCart() {
  const { t, tx } = useT();
  const db = useDb();
  const items = cartLines(db.cart, db.foods);
  const sub = cartTotal(db.cart, db.foods, false);
  return (
    <>
      <PageHero image="img:pithla" eyebrow={t("Food Shopping Cart")} title={t("Your food cart")} />
      <Section>
        {items.length === 0 ? (
          <Empty icon="cart" title={t("Your cart is empty")} text={t("Add some village favourites from the local food menu.")}>
            <Link to="/local-food" className={btn("primary")}>{t("Browse local food")}</Link>
          </Empty>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-4">
              {items.map(({ food, qty, total }) => {
                const vendor = db.vendors.find((v) => v.id === food.vendorId);
                return (
                  <div key={food.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 rounded-3xl border bg-card p-4 shadow-soft sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center">
                    <Img src={food.image} alt={tx(food.name)} className="aspect-square w-full rounded-2xl" />
                    <div className="min-w-0">
                      <Link to="/food-details/$id" params={{ id: food.id }} className="font-semibold text-deep hover:text-primary">{tx(food.name)}</Link>
                      <p className="text-xs text-muted-foreground">{tx(vendor?.name)}</p>
                      <p className="mt-1 text-sm">{inr(food.price)} × {qty}</p>
                      {!food.available && <p className="mt-1 text-xs font-semibold text-destructive">{t("Currently unavailable — remove to continue")}</p>}
                    </div>
                    <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end">
                      <div className="inline-flex items-center rounded-full border">
                        <button type="button" aria-label={t("Decrease quantity")} onClick={() => setCartQty(food.id, qty - 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary"><Icon name="minus" size={14} /></button>
                        <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                        <button type="button" aria-label={t("Increase quantity")} onClick={() => setCartQty(food.id, qty + 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary"><Icon name="plus" size={14} /></button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display text-lg font-semibold text-primary">{inr(total)}</span>
                        <button type="button" aria-label={t("Remove item")} onClick={() => { setCartQty(food.id, 0); toast.info(t("Item removed from cart")); }} className="grid h-9 w-9 place-items-center rounded-full text-destructive hover:bg-destructive/10"><Icon name="trash" size={16} /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="flex flex-wrap justify-between gap-3">
                <Link to="/local-food" className={btn("outline", "sm")}><Icon name="plus" size={15} /> {t("Add more items")}</Link>
                <Btn variant="ghost" size="sm" onClick={async () => { if (await confirmAsk({ title: t("Empty the cart?"), message: t("All items will be removed from your cart."), confirmLabel: t("Empty cart"), danger: true })) clearCart(); }}>
                  <Icon name="trash" size={15} /> {t("Empty cart")}
                </Btn>
              </div>
            </div>
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <Panel title={t("Cart total")}>
                <dl className="divide-y">
                  <Row label={t("Items")}>{items.reduce((n, l) => n + l.qty, 0)}</Row>
                  <Row label={t("Subtotal")}>{inr(sub)}</Row>
                  <Row label={t("Delivery (optional)")}>+ {inr(DELIVERY_FEE)}</Row>
                  <Row label={t("Total for pickup")}><span className="font-display text-xl text-primary">{inr(sub)}</span></Row>
                </dl>
                {items.some((l) => !l.food.available) ? (
                  <p className="mt-4 text-sm font-semibold text-destructive">{t("Remove unavailable items to continue to checkout.")}</p>
                ) : (
                  <Link to="/food-checkout" className={btn("gold", "md", "mt-5 w-full")}>{t("Proceed to checkout")} <Icon name="arrow" size={16} /></Link>
                )}
              </Panel>
            </aside>
          </div>
        )}
      </Section>
    </>
  );
}
