import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Badge, Btn, Icon, Img, Stars, StatusBadge, btn, toast } from "@/components/kit";
import { addToCart } from "@/lib/cart";
import { foodCatLabel } from "@/lib/catalog";
import { fmtDate, inr } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { useDb } from "@/lib/store";
import type { Destination, Food, Hotel, Review, TourPackage } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageHero({ title, subtitle, image, eyebrow }: { title: string; subtitle?: string; image: string; eyebrow?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-deep text-cream">
      <Img src={image} alt="" eager className="absolute inset-0 -z-10 h-full w-full" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/65 to-night/30" />
      <div className="container-x animate-rise py-16 md:py-24">
        {eyebrow && <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold uppercase">{eyebrow}</p>}
        <h1 className="max-w-3xl text-4xl leading-tight font-semibold text-balance md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base text-cream/85 md:text-lg">{subtitle}</p>}
      </div>
    </section>
  );
}

export function Heading({ eyebrow, title, sub, center, light, action }: { eyebrow?: string; title: string; sub?: string; center?: boolean; light?: boolean; action?: ReactNode }) {
  return (
    <div className={cn("mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between", center && "items-center text-center md:flex-col md:items-center")}>
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        {eyebrow && (
          <p className={cn("mb-2 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase", light ? "text-gold" : "text-earth")}>
            <span className="h-px w-8 bg-current" /> {eyebrow}
          </p>
        )}
        <h2 className={cn("text-3xl leading-tight font-semibold text-balance md:text-4xl", light ? "text-cream" : "text-deep")}>{title}</h2>
        {sub && <p className={cn("mt-3 text-base", light ? "text-cream/80" : "text-muted-foreground")}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export const Section = ({ children, className, id }: { children: ReactNode; className?: string; id?: string }) => (
  <section id={id} className={cn("py-16 md:py-24", className)}>
    <div className="container-x">{children}</div>
  </section>
);

export const cardCls = "group overflow-hidden rounded-3xl border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift";

export function Meta({ icon, children }: { icon: Parameters<typeof Icon>[0]["name"]; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <Icon name={icon} size={14} className="text-earth" /> {children}
    </span>
  );
}

export function DestinationCard({ d }: { d: Destination }) {
  const { t, tx } = useT();
  return (
    <Link to="/destinations" search={{ view: d.id }} className={cn(cardCls, "relative block aspect-[4/5]")}>
      <Img src={d.image} alt={tx(d.name)} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-linear-to-t from-night/90 via-night/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
        <h3 className="text-xl font-semibold">{tx(d.name)}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-cream/80">
          <Icon name="clock" size={13} className="text-gold" /> {tx(d.duration)}
        </p>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-gold">
          {t("View details")} <Icon name="arrow" size={15} className="transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export function HotelCard({ h }: { h: Hotel }) {
  const { t, tx } = useT();
  const db = useDb();
  const rooms = db.rooms.filter((r) => r.hotelId === h.id);
  const from = rooms.length ? Math.min(...rooms.map((r) => r.price)) : 0;
  const open = h.available && rooms.some((r) => r.available);
  return (
    <article className={cn(cardCls, "flex flex-col")}>
      <Link to="/hotel-details/$id" params={{ id: h.id }} className="relative block aspect-[4/3] overflow-hidden">
        <Img src={h.images[0]} alt={tx(h.name)} className="h-full w-full transition duration-700 group-hover:scale-105" />
        <span className="absolute top-3 left-3">
          <StatusBadge status={open ? "available" : "unavailable"} />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-lg font-semibold text-deep">{tx(h.name)}</h3>
          <Stars value={h.rating} showValue size={13} />
        </div>
        <div className="mt-1.5 flex flex-col gap-1">
          <Meta icon="pin">{tx(h.location)}</Meta>
          <Meta icon="user">
            {t("Host")}: {h.ownerName}
          </Meta>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {h.amenities.slice(0, 3).map((a) => (
            <Badge key={a} className="bg-secondary text-secondary-foreground">
              {t(a)}
            </Badge>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="text-sm text-muted-foreground">
            {t("From")} <span className="font-display text-xl font-semibold text-primary">{inr(from)}</span> / {t("night")}
          </p>
          <Link to="/hotel-details/$id" params={{ id: h.id }} className={btn("outline", "sm")}>
            {t("View")}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function FoodCard({ f }: { f: Food }) {
  const { t, tx } = useT();
  const db = useDb();
  const vendor = db.vendors.find((v) => v.id === f.vendorId);
  return (
    <article className={cn(cardCls, "flex flex-col")}>
      <Link to="/food-details/$id" params={{ id: f.id }} className="relative block aspect-[4/3] overflow-hidden">
        <Img src={f.image} alt={tx(f.name)} className="h-full w-full transition duration-700 group-hover:scale-105" />
        <Badge className="absolute top-3 left-3 bg-cream/95 text-deep">{t(foodCatLabel(f.category))}</Badge>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-lg font-semibold text-deep">
            <Link to="/food-details/$id" params={{ id: f.id }} className="hover:text-primary">
              {tx(f.name)}
            </Link>
          </h3>
          <span className="font-display text-lg font-semibold text-primary">{inr(f.price)}</span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{tx(f.description)}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Meta icon="food">{tx(vendor?.name)}</Meta>
          <Stars value={f.rating} size={12} />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <StatusBadge status={f.available ? "available" : "unavailable"} />
          <Btn
            size="sm"
            disabled={!f.available}
            onClick={() => {
              addToCart(f.id);
              toast.success(t("Added to cart"));
            }}
          >
            <Icon name="plus" size={15} /> {t("Add to cart")}
          </Btn>
        </div>
      </div>
    </article>
  );
}

export function PackageCard({ p }: { p: TourPackage }) {
  const { t, tx, lang } = useT();
  const next = p.dates.filter((d) => d >= new Date().toISOString().slice(0, 10))[0];
  return (
    <article className={cn(cardCls, "flex flex-col")}>
      <Link to="/package-details/$id" params={{ id: p.id }} className="relative block aspect-[4/3] overflow-hidden">
        <Img src={p.images[0]} alt={tx(p.name)} className="h-full w-full transition duration-700 group-hover:scale-105" />
        <span className="absolute top-3 left-3">
          <Badge className={p.difficulty === "easy" ? "bg-cream/95 text-success" : p.difficulty === "hard" ? "bg-cream/95 text-destructive" : "bg-cream/95 text-earth"}>{t(p.difficulty === "easy" ? "Easy" : p.difficulty === "hard" ? "Hard" : "Moderate")}</Badge>
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold text-deep">{tx(p.name)}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{tx(p.description)}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          <Meta icon="clock">{tx(p.duration)}</Meta>
          <Meta icon="users">
            {t("Max")} {p.maxGroup}
          </Meta>
          {next && <Meta icon="calendar">{fmtDate(next, lang)}</Meta>}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="text-sm text-muted-foreground">
            <span className="font-display text-xl font-semibold text-primary">{inr(p.price)}</span> / {t("person")}
          </p>
          <div className="flex gap-2">
            <Link to="/package-details/$id" params={{ id: p.id }} className={btn("outline", "sm")}>
              {t("Details")}
            </Link>
            <Link to="/tour-booking" search={{ pkg: p.id }} className={btn("primary", "sm")}>
              {t("Book")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ReviewCard({ r }: { r: Review }) {
  const { tx, lang } = useT();
  return (
    <figure className="flex h-full flex-col rounded-3xl border bg-card p-6 shadow-soft">
      <Stars value={r.rating} showValue={false} />
      <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground/90">“{tx(r.text)}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t pt-4">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary font-display font-semibold text-primary-foreground">{r.name.charAt(0)}</span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{r.name}</span>
          <span className="block text-xs text-muted-foreground">
            {r.place} · {fmtDate(r.createdAt, lang)}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export function NotFoundBlock({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="container-x py-24 text-center">
      <p className="font-display text-7xl font-semibold text-gold">404</p>
      <h1 className="mt-4 text-3xl font-semibold text-deep">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export function SeasonNote() {
  const { t } = useT();
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-warning/40 bg-warning/12 p-4 text-sm text-earth">
      <Icon name="info" className="mt-0.5" />
      <p>
        <strong>{t("Check before you travel.")}</strong> {t("Weather, trail conditions, waterfalls and access to forts and viewpoints change with the season. Please verify current conditions and any local restrictions with the Samiti or local authorities before travelling.")}
      </p>
    </div>
  );
}
