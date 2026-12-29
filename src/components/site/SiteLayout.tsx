import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, L, btn } from "@/components/kit";
import { useT } from "@/lib/i18n";
import { useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Logo({ light }: { light?: boolean }) {
  const { t } = useT();
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <svg viewBox="0 0 48 48" className="h-10 w-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="var(--forest)" />
        <circle cx="33" cy="16" r="5" fill="var(--gold)" />
        <path d="M4 34 17 17l6 7 6-9 15 19a24 24 0 0 1-40 0z" fill="var(--cream)" />
        <path d="M7 38c5-3 10-3 17 0s12 3 17 0a24 24 0 0 1-34 0z" fill="var(--gold)" />
      </svg>
      <span className="min-w-0 leading-tight">
        <span className={cn("block truncate font-display text-lg font-semibold", light ? "text-cream" : "text-deep")}>{t("Naneghat Gramparyatan")}</span>
        <span className={cn("block truncate text-[11px] font-medium tracking-wide uppercase", light ? "text-gold" : "text-earth")}>{t("Village Tourism · Sahyadri")}</span>
      </span>
    </span>
  );
}

export function LangSwitch({ dark }: { dark?: boolean }) {
  const { lang, setLang, t } = useT();
  return (
    <div role="group" aria-label={t("Language")} className={cn("inline-flex shrink-0 items-center rounded-full p-0.5 text-xs font-semibold", dark ? "bg-cream/10 text-cream" : "bg-secondary text-foreground")}>
      {(["en", "mr"] as const).map((l) => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={cn("rounded-full px-2.5 py-1 transition", lang === l ? "bg-gold text-night shadow-xs" : "opacity-80 hover:opacity-100")}>
          {l === "en" ? "English" : "मराठी"}
        </button>
      ))}
    </div>
  );
}

const MAIN = [
  { to: "/", label: L("Home") },
  { to: "/explore-naneghat", label: L("Explore") },
  { to: "/destinations", label: L("Destinations") },
  { to: "/stay-hotels", label: L("Stay") },
  { to: "/local-food", label: L("Local Food") },
  { to: "/trekking-tours", label: L("Treks & Tours") },
  { to: "/gallery", label: L("Gallery") },
] as const;
const MORE = [
  { to: "/about-us", label: L("About Us") },
  { to: "/committee", label: L("Committee") },
  { to: "/reviews", label: L("Reviews") },
  { to: "/contact", label: L("Contact") },
] as const;

function Header() {
  const { t, tx } = useT();
  const db = useDb();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const count = db.cart.reduce((n, l) => n + l.qty, 0);
  useEffect(() => {
    setOpen(false);
    setMore(false);
  }, [path]);
  useEffect(() => {
    if (!more) return;
    const close = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMore(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [more]);
  const moreActive = MORE.some((m) => m.to === path);
  const linkCls = "relative rounded-full px-3 py-2 text-sm font-semibold text-foreground/80 transition hover:text-primary";
  const active = "text-primary after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold";

  return (
    <header className="sticky top-0 z-50">
      {db.settings.bannerEnabled && (
        <div className="bg-deep text-cream">
          <div className="container-x flex items-center justify-between gap-3 py-1.5 text-xs">
            <p className="min-w-0 truncate">
              <span className="mr-1.5 text-gold">✦</span>
              {tx(db.settings.banner)}
            </p>
            <div className="hidden sm:block">
              <LangSwitch dark />
            </div>
          </div>
        </div>
      )}
      <div className="border-b bg-background/90 backdrop-blur-md">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <Link to="/" aria-label={t("Naneghat Gramparyatan")} className="min-w-0">
            <Logo />
          </Link>
          <nav aria-label={t("Main navigation")} className="hidden items-center xl:flex">
            {MAIN.map((m) => (
              <Link key={m.to} to={m.to} activeOptions={{ exact: m.to === "/" }} className={linkCls} activeProps={{ className: active }}>
                {t(m.label)}
              </Link>
            ))}
            <div ref={moreRef} className="relative">
              <button type="button" onClick={() => setMore((v) => !v)} aria-expanded={more} className={cn(linkCls, "inline-flex items-center gap-1", moreActive && active)}>
                {t("More")} <Icon name="down" size={14} className={cn("transition", more && "rotate-180")} />
              </button>
              {more && (
                <div className="animate-pop absolute right-0 mt-2 w-48 rounded-2xl border bg-popover p-1.5 shadow-lift">
                  {MORE.map((m) => (
                    <Link key={m.to} to={m.to} className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-secondary" activeProps={{ className: "bg-secondary text-primary" }}>
                      {t(m.label)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            {!db.settings.bannerEnabled && (
              <div className="hidden sm:block">
                <LangSwitch />
              </div>
            )}
            <Link to="/food-cart" aria-label={t("Food cart")} className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-secondary">
              <Icon name="cart" />
              {count > 0 && <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-night">{count}</span>}
            </Link>
            <Link to="/stay-hotels" className={btn("primary", "sm", "hidden md:inline-flex")}>
              {t("Book Now")}
            </Link>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={t("Menu")} className="grid h-10 w-10 place-items-center rounded-full hover:bg-secondary xl:hidden">
              <Icon name={open ? "x" : "menu"} size={22} />
            </button>
          </div>
        </div>
        {open && (
          <nav aria-label={t("Mobile navigation")} className="animate-pop max-h-[calc(100dvh-6rem)] overflow-y-auto border-t bg-background xl:hidden">
            <div className="container-x grid gap-1 py-4 sm:grid-cols-2">
              {[...MAIN, ...MORE].map((m) => (
                <Link key={m.to} to={m.to} activeOptions={{ exact: m.to === "/" }} className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-secondary" activeProps={{ className: "bg-secondary text-primary" }}>
                  {t(m.label)}
                </Link>
              ))}
              <div className="mt-2 flex items-center justify-between gap-3 border-t pt-4 sm:col-span-2">
                <LangSwitch />
                <Link to="/stay-hotels" className={btn("primary", "sm")}>
                  {t("Book Now")}
                </Link>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

function Footer() {
  const { t, tx } = useT();
  const { settings: s } = useDb();
  const col = "space-y-2.5 text-sm text-cream/75";
  const a = "block transition hover:text-gold";
  const h = "mb-4 font-display text-base font-semibold text-cream";
  return (
    <footer className="topo bg-night text-cream">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/75">{tx(s.footerText)}</p>
          <div className="mt-5 flex gap-2">
            {(
              [
                ["instagram", s.instagram, "Instagram"],
                ["facebook", s.facebook, "Facebook"],
                ["whatsapp", "https://wa.me/" + s.whatsapp, "WhatsApp"],
              ] as const
            ).map(([icon, href, label]) => (
              <a key={icon} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-10 w-10 place-items-center rounded-full bg-cream/10 transition hover:bg-gold hover:text-night">
                <Icon name={icon} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3 className={h}>{t("Quick Links")}</h3>
          <div className={col}>
            <Link to="/" className={a}>{t("Home")}</Link>
            <Link to="/explore-naneghat" className={a}>{t("Explore Naneghat")}</Link>
            <Link to="/gallery" className={a}>{t("Gallery")}</Link>
            <Link to="/about-us" className={a}>{t("About Us")}</Link>
            <Link to="/committee" className={a}>{t("Committee")}</Link>
            <Link to="/reviews" className={a}>{t("Reviews")}</Link>
            <Link to="/contact" className={a}>{t("Contact")}</Link>
          </div>
        </div>
        <div>
          <h3 className={h}>{t("Explore & Book")}</h3>
          <div className={col}>
            <Link to="/destinations" className={a}>{t("Tourist Destinations")}</Link>
            <Link to="/stay-hotels" className={a}>{t("Hotel Booking")}</Link>
            <Link to="/local-food" className={a}>{t("Food Ordering")}</Link>
            <Link to="/trekking-tours" className={a}>{t("Trekking Packages")}</Link>
            <Link to="/food-cart" className={a}>{t("Food cart")}</Link>
          </div>
        </div>
        <div>
          <h3 className={h}>{t("Partners")}</h3>
          <div className={col}>
            <Link to="/hotel-registration" className={a}>{t("Register your hotel")}</Link>
            <Link to="/vendor-registration" className={a}>{t("Register as food vendor")}</Link>
            <Link to="/hotel-owner/login" className={a}>{t("Hotel Owner Login")}</Link>
            <Link to="/food-vendor/login" className={a}>{t("Food Vendor Login")}</Link>
            <Link to="/admin/login" className={btn("gold", "sm", "mt-2")}>
              <Icon name="shield" size={15} /> {t("Admin Login")}
            </Link>
          </div>
        </div>
        <div>
          <h3 className={h}>{t("Contact Information")}</h3>
          <div className={col}>
            <p className="font-semibold text-cream">{t("Naneghat Gramparyatan Samiti")}</p>
            <p className="flex gap-2"><Icon name="pin" size={16} className="mt-0.5 text-gold" /> {tx(s.address)}</p>
            <a href={"tel:" + s.phone.replace(/\s/g, "")} className={cn(a, "flex gap-2")}><Icon name="phone" size={16} className="mt-0.5 text-gold" /> {s.phone}</a>
            <a href={"mailto:" + s.email} className={cn(a, "flex gap-2")}><Icon name="mail" size={16} className="mt-0.5 text-gold" /> {s.email}</a>
            <div className="pt-2">
              <LangSwitch dark />
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-center text-xs text-cream/65 md:flex-row md:text-left">
          <p>
            © {new Date().getFullYear()} {t("Naneghat Gramparyatan Samiti")}. {t("Demo platform with sample data.")}
          </p>
          <p className="font-medium text-cream/90">Designed and development by SOSynch Ai Tech</p>
        </div>
      </div>
    </footer>
  );
}

function FloatingContacts() {
  const { t } = useT();
  const { settings: s } = useDb();
  const base = "grid h-12 w-12 place-items-center rounded-full shadow-lift ring-2 ring-cream/80 transition duration-200 hover:scale-110";
  return (
    <div className="fixed right-3 bottom-4 z-40 flex flex-col gap-2.5 sm:right-5 sm:bottom-6">
      <a href={s.instagram} target="_blank" rel="noreferrer" aria-label={t("Instagram")} title={t("Instagram")} className={cn(base, "bg-linear-to-br from-gold via-destructive to-earth text-cream")}>
        <Icon name="instagram" size={22} />
      </a>
      <a href={"https://wa.me/" + s.whatsapp} target="_blank" rel="noreferrer" aria-label={t("WhatsApp")} title={t("WhatsApp")} className={cn(base, "bg-whatsapp text-night")}>
        <Icon name="whatsapp" size={22} />
      </a>
      <a href={"tel:" + s.phone.replace(/\s/g, "")} aria-label={t("Call us")} title={t("Call us")} className={cn(base, "bg-primary text-primary-foreground")}>
        <Icon name="phone" size={20} />
      </a>
    </div>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingContacts />
    </div>
  );
}
