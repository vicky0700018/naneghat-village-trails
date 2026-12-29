import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Empty, Field, Icon, PaymentPicker, PersonFields, Textarea, btn, personErrors, toast, type Errors } from "@/components/kit";
import { PageHero, Section } from "@/components/site/blocks";
import { Confirmation, Panel, Row } from "@/components/site/booking";
import { saveCustomer } from "@/lib/catalog";
import { inr, txn, uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { DELIVERY_FEE, cartLines, cartTotal, initialPayStatus } from "@/lib/logic";
import { noindex } from "@/lib/seo";
import { mutate, useDb } from "@/lib/store";
import type { FoodOrder, PayMethod, Person } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/food-checkout")({
  head: () => noindex("Food Checkout"),
  component: FoodCheckout,
});

function FoodCheckout() {
  const { t, tx } = useT();
  const db = useDb();
  const [person, setPerson] = useState<Person>({ name: "", mobile: "", email: "" });
  const [mode, setMode] = useState<"pickup" | "delivery">("pickup");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [pay, setPay] = useState<PayMethod>("cash");
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<FoodOrder[] | null>(null);
  const items = cartLines(db.cart, db.foods);
  const total = cartTotal(db.cart, db.foods, mode === "delivery");

  if (done) {
    const first = done[0];
    if (!first) return null;
    return (
      <Section>
        <Confirmation
          title={t("Order placed")}
          text={t("The vendor has received your order and will start preparing it after accepting.")}
          id={done.map((o) => o.id).join(", ")}
          pay={first}
          actions={
            <>
              <Link to="/local-food" className={btn("outline", "sm")}>{t("Order more food")}</Link>
              <Link to="/" className={btn("primary", "sm")}>{t("Back to Home")}</Link>
            </>
          }
        >
          {done.map((o) => (
            <Row key={o.id} label={tx(db.vendors.find((v) => v.id === o.vendorId)?.name)}>
              <span className="block">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</span>
              <span className="text-primary">{inr(o.amount)}</span>
            </Row>
          ))}
          <Row label={t("Customer")}>{first.customer.name}</Row>
          <Row label={t("Order type")}>{first.mode === "pickup" ? t("Pickup") : t("Delivery")}</Row>
          {first.address && <Row label={t("Delivery address")}>{first.address}</Row>}
          <Row label={t("Total amount")}>{inr(done.reduce((n, o) => n + o.amount, 0))}</Row>
        </Confirmation>
      </Section>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = personErrors(person, t);
    if (mode === "delivery" && address.trim().length < 8) err["address"] = t("Enter the homestay name or full address for delivery.");
    if (items.some((l) => !l.food.available)) err["cart"] = t("Remove unavailable items to continue to checkout.");
    setErrors(err);
    if (Object.keys(err).length) return toast.error(t("Please correct the highlighted fields."));
    const customer = { name: person.name.trim(), mobile: person.mobile.trim(), email: person.email.trim() };
    const vendors = [...new Set(items.map((l) => l.food.vendorId))];
    const orders: FoodOrder[] = vendors.map((vendorId, idx) => {
      const mine = items.filter((l) => l.food.vendorId === vendorId);
      return {
        id: uid("FO"),
        vendorId,
        items: mine.map((l) => ({ foodId: l.food.id, name: l.food.name.en, qty: l.qty, price: l.food.price })),
        customer,
        mode,
        address: mode === "delivery" ? address.trim() : "",
        amount: mine.reduce((n, l) => n + l.total, 0) + (mode === "delivery" && idx === 0 ? DELIVERY_FEE : 0),
        status: "pending",
        payMethod: pay,
        payStatus: initialPayStatus(pay),
        txnId: pay === "cash" ? "" : txn(),
        createdAt: new Date().toISOString(),
        note: note.trim(),
      };
    });
    if (!mutate((d) => ({ ...d, foodOrders: [...orders, ...d.foodOrders], cart: [] }))) return toast.error(t("Could not save. Browser storage is full."));
    saveCustomer(customer);
    toast.success(t("Order placed"));
    setDone(orders);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHero image="img:zunka" eyebrow={t("Food Checkout")} title={t("Complete your food order")} />
      <Section>
        {items.length === 0 ? (
          <Empty icon="cart" title={t("Your cart is empty")} text={t("Add some village favourites from the local food menu.")}>
            <Link to="/local-food" className={btn("primary")}>{t("Browse local food")}</Link>
          </Empty>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-6">
              <Panel title={t("Customer information")}>
                <PersonFields value={person} onChange={setPerson} errors={errors} />
              </Panel>
              <Panel title={t("Pickup or delivery")}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["pickup", "home", t("Pickup"), t("Collect from the vendor. No extra charge.")],
                      ["delivery", "pin", t("Delivery"), `${t("Within the Naneghat – Ghatghar village area only.")} + ${inr(DELIVERY_FEE)}`],
                    ] as const
                  ).map(([id, icon, label, text]) => (
                    <label key={id} className={cn("flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition", mode === id ? "border-gold bg-gold/10 ring-2 ring-gold/30" : "bg-card hover:border-primary/40")}>
                      <input type="radio" name="mode" className="mt-1 accent-(--forest)" checked={mode === id} onChange={() => setMode(id)} />
                      <span>
                        <span className="flex items-center gap-1.5 font-semibold"><Icon name={icon} size={16} /> {label}</span>
                        <span className="block text-xs text-muted-foreground">{text}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {mode === "delivery" && (
                  <Field label={t("Delivery address")} required error={errors["address"]} className="mt-4">
                    <Textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder={t("Homestay name, village, landmark")} maxLength={200} />
                  </Field>
                )}
                <Field label={t("Note for the vendor (optional)")} className="mt-4">
                  <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder={t("Less spicy, pickup time, etc.")} />
                </Field>
              </Panel>
              <Panel title={t("Payment")}>
                <PaymentPicker value={pay} onChange={setPay} />
              </Panel>
            </div>
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <Panel title={t("Order summary")}>
                <ul className="mb-3 space-y-2 text-sm">
                  {items.map((l) => (
                    <li key={l.food.id} className="flex justify-between gap-3">
                      <span className="min-w-0">{tx(l.food.name)} × {l.qty}</span>
                      <span className="font-semibold">{inr(l.total)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="divide-y border-t">
                  {mode === "delivery" && <Row label={t("Delivery")}>{inr(DELIVERY_FEE)}</Row>}
                  <Row label={t("Total amount")}><span className="font-display text-xl text-primary">{inr(total)}</span></Row>
                </dl>
                {errors["cart"] && <p className="mt-2 text-sm font-semibold text-destructive">{errors["cart"]}</p>}
                <Btn type="submit" variant="gold" className="mt-5 w-full">{t("Place order")}</Btn>
                <Link to="/food-cart" className={btn("ghost", "sm", "mt-2 w-full")}>{t("Edit cart")}</Link>
              </Panel>
            </aside>
          </form>
        )}
      </Section>
    </>
  );
}
