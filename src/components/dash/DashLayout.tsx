import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Btn, Icon, Input, btn, confirmAsk, toast, type IconName } from "@/components/kit";
import { LangSwitch, Logo } from "@/components/site/SiteLayout";
import { DEMO } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { resetDb, setSession, useDb, useHydrated, useSession } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

export type DashRoute =
  | "/admin/dashboard"
  | "/admin/hotels"
  | "/admin/rooms"
  | "/admin/hotel-bookings"
  | "/admin/vendors"
  | "/admin/food-items"
  | "/admin/food-orders"
  | "/admin/tour-packages"
  | "/admin/tour-bookings"
  | "/admin/customers"
  | "/admin/payments"
  | "/admin/reviews"
  | "/admin/committee"
  | "/admin/gallery"
  | "/admin/destinations"
  | "/admin/reports"
  | "/admin/website-settings"
  | "/hotel-owner/dashboard"
  | "/hotel-owner/profile"
  | "/hotel-owner/rooms"
  | "/hotel-owner/bookings"
  | "/hotel-owner/earnings"
  | "/food-vendor/dashboard"
  | "/food-vendor/profile"
  | "/food-vendor/menu"
  | "/food-vendor/orders"
  | "/food-vendor/earnings";

export interface DashNavItem {
  to: DashRoute;
  label: string;
  icon: IconName;
  badge?: number;
  group?: string;
}

export function DashLayout({
  role,
  portalTitle,
  nav,
  children,
}: {
  role: Role;
  portalTitle: string;
  nav: DashNavItem[];
  children: ReactNode;
}) {
  const { t, tx } = useT();
  const db = useDb();
  const hydrated = useHydrated();
  const session = useSession();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickQ, setQuickQ] = useState("");
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
  }, [path]);

  useEffect(() => {
    if (!notifOpen) return;
    const close = (e: MouseEvent) => {
      if (!notifRef.current?.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [notifOpen]);

  const authorized = hydrated && session?.role === role;

  useEffect(() => {
    if (hydrated && !authorized) {
      navigate({ to: DEMO[role].login, replace: true });
    }
  }, [hydrated, authorized, role, navigate]);

  const notifications = useMemo(() => {
    if (role === "admin") {
      const list: { text: string; to: DashRoute; count: number }[] = [];
      const ph = db.hotels.filter((h) => h.status === "pending").length;
      const pv = db.vendors.filter((v) => v.status === "pending").length;
      const pr = db.reviews.filter((r) => r.status === "pending").length;
      const phb = db.hotelBookings.filter((b) => b.status === "pending").length;
      const pfo = db.foodOrders.filter((o) => o.status === "pending").length;
      const ptb = db.tourBookings.filter((b) => b.status === "pending").length;
      if (ph) list.push({ text: t("Pending hotel approvals"), to: "/admin/hotels", count: ph });
      if (pv) list.push({ text: t("Pending vendor approvals"), to: "/admin/vendors", count: pv });
      if (pr) list.push({ text: t("Pending review approvals"), to: "/admin/reviews", count: pr });
      if (phb) list.push({ text: t("Pending hotel bookings"), to: "/admin/hotel-bookings", count: phb });
      if (pfo) list.push({ text: t("Pending food orders"), to: "/admin/food-orders", count: pfo });
      if (ptb) list.push({ text: t("Pending tour bookings"), to: "/admin/tour-bookings", count: ptb });
      return list;
    }
    if (role === "hotel-owner") {
      const hid = session?.entityId ?? "h1";
      const phb = db.hotelBookings.filter((b) => b.hotelId === hid && b.status === "pending").length;
      return phb ? [{ text: t("Pending booking requests"), to: "/hotel-owner/bookings", count: phb }] : [];
    }
    const vid = session?.entityId ?? "v1";
    const pfo = db.foodOrders.filter((o) => o.vendorId === vid && o.status === "pending").length;
    return pfo ? [{ text: t("New incoming orders"), to: "/food-vendor/orders", count: pfo }] : [];
  }, [role, db, session?.entityId, t]);

  const totalNotifs = notifications.reduce((n, x) => n + x.count, 0);

  const quickHits = useMemo(() => {
    const q = quickQ.trim().toLowerCase();
    if (!q) return [];
    return nav.filter((n) => t(n.label).toLowerCase().includes(q) || n.label.toLowerCase().includes(q)).slice(0, 6);
  }, [quickQ, nav, t]);

  if (!hydrated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background">
        <p className="text-sm font-medium text-muted-foreground">{t("Loading…")}</p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="topo grid min-h-dvh place-items-center bg-deep px-4">
        <div className="max-w-md rounded-3xl bg-card p-8 text-center shadow-lift">
          <Icon name="shield" size={34} className="mx-auto text-earth" />
          <h1 className="mt-4 text-2xl font-semibold text-deep">{t("Sign in required")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("Please sign in with the demo account for this portal to continue.")}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={DEMO[role].login} className={btn("primary")}>
              {t("Go to Login")}
            </Link>
            <Link to="/" className={btn("outline")}>
              {t("Back to website")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeNav = nav.find((n) => n.to === path);
  const ownedName =
    role === "hotel-owner"
      ? tx(db.hotels.find((h) => h.id === session?.entityId)?.name)
      : role === "food-vendor"
        ? tx(db.vendors.find((v) => v.id === session?.entityId)?.name)
        : t("Naneghat Gramparyatan Samiti");

  const logout = () => {
    setSession(null);
    toast.info(t("Signed out"));
    navigate({ to: DEMO[role].login });
  };

  const sidebarBody = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-4 py-4">
        <Link to={DEMO[role].home} className="block">
          <Logo light />
        </Link>
        <p className="mt-2 truncate rounded-xl bg-cream/8 px-3 py-1.5 text-xs font-semibold text-gold">
          {t(portalTitle)} · {ownedName}
        </p>
      </div>
      <nav aria-label={t("Dashboard navigation")} className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {nav.map((item, idx) => {
          const prevGroup = idx > 0 ? nav[idx - 1]?.group : undefined;
          const showGroup = item.group && item.group !== prevGroup;
          const isActive = path === item.to;
          return (
            <div key={item.to}>
              {showGroup && (
                <p className="mt-4 mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-cream/45 uppercase">
                  {t(item.group!)}
                </p>
              )}
              <Link
                to={item.to}
                className={cn(
                  "flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground shadow-xs"
                    : "text-cream/80 hover:bg-sidebar-accent hover:text-cream",
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon name={item.icon} size={17} />
                  <span className="truncate">{t(item.label)}</span>
                </span>
                {!!item.badge && item.badge > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-bold",
                      isActive ? "bg-night/15 text-night" : "bg-gold text-night",
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            </div>
          );
        })}
      </nav>
      <div className="space-y-2 border-t border-sidebar-border p-3">
        <Link to="/" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-cream/80 hover:bg-sidebar-accent hover:text-cream">
          <Icon name="globe" size={16} /> {t("View Website")}
        </Link>
        {role === "admin" && (
          <button
            type="button"
            onClick={async () => {
              if (
                await confirmAsk({
                  title: t("Reset demo data?"),
                  message: t("All edits, demo bookings and orders stored in this browser will be restored to the starting sample data."),
                  confirmLabel: t("Reset demo data"),
                  danger: true,
                })
              ) {
                resetDb();
                toast.success(t("Demo data restored"));
              }
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-cream/75 hover:bg-sidebar-accent hover:text-cream"
          >
            <Icon name="settings" size={16} /> {t("Reset demo data")}
          </button>
        )}
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-gold hover:bg-cream/10"
        >
          <Icon name="logout" size={16} /> {t("Log out")}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="hidden w-68 shrink-0 border-r border-sidebar-border lg:sticky lg:top-0 lg:block lg:h-dvh">
        {sidebarBody}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-[60] flex lg:hidden">
          <div className="fixed inset-0 bg-night/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-lift">{sidebarBody}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label={t("Open menu")}
                className="grid h-10 w-10 place-items-center rounded-xl border hover:bg-secondary lg:hidden"
              >
                <Icon name="menu" size={20} />
              </button>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold tracking-wide text-earth uppercase">{t(portalTitle)}</p>
                <p className="truncate font-display text-base font-semibold text-deep">{activeNav ? t(activeNav.label) : t("Dashboard")}</p>
              </div>
            </div>

            <div className="relative hidden w-64 md:block">
              <Icon name="search" size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={quickQ}
                onChange={(e) => setQuickQ(e.target.value)}
                placeholder={t("Jump to module…")}
                className="h-9 rounded-full py-0 pl-9 text-xs"
              />
              {quickHits.length > 0 && (
                <div className="absolute inset-x-0 top-11 z-50 rounded-2xl border bg-popover p-1.5 shadow-lift">
                  {quickHits.map((hit) => (
                    <button
                      key={hit.to}
                      type="button"
                      onClick={() => {
                        setQuickQ("");
                        navigate({ to: hit.to });
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold hover:bg-secondary"
                    >
                      <Icon name={hit.icon} size={14} className="text-primary" />
                      {t(hit.label)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden sm:block">
                <LangSwitch />
              </div>

              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label={t("Notifications")}
                  className="relative grid h-10 w-10 place-items-center rounded-full border bg-background hover:bg-secondary"
                >
                  <Icon name="bell" size={18} />
                  {totalNotifs > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-night">
                      {totalNotifs}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="animate-pop absolute right-0 mt-2 w-72 rounded-2xl border bg-popover p-3 shadow-lift">
                    <p className="mb-2 text-xs font-semibold tracking-wide text-earth uppercase">{t("Notifications")}</p>
                    {notifications.length === 0 ? (
                      <p className="py-3 text-center text-xs text-muted-foreground">{t("All caught up — no pending items.")}</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {notifications.map((n) => (
                          <li key={n.to}>
                            <Link
                              to={n.to}
                              onClick={() => setNotifOpen(false)}
                              className="flex items-center justify-between gap-2 rounded-xl bg-secondary/70 px-3 py-2 text-xs font-semibold hover:bg-secondary"
                            >
                              <span>{n.text}</span>
                              <span className="rounded-full bg-gold px-2 py-0.5 text-night">{n.count}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <div className="hidden items-center gap-2 rounded-full border bg-background py-1 pr-3 pl-1.5 xl:flex">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-bold text-gold">
                  {(session?.name ?? "U").charAt(0)}
                </span>
                <span className="text-xs font-semibold text-deep">{session?.email}</span>
              </div>

              <Btn variant="soft" size="sm" onClick={logout} className="hidden sm:inline-flex">
                <Icon name="logout" size={14} /> {t("Log out")}
              </Btn>
            </div>
          </div>
          <div className="flex items-center justify-between border-t px-4 py-1.5 sm:hidden">
            <LangSwitch />
            <Btn variant="ghost" size="sm" onClick={logout}>
              <Icon name="logout" size={14} /> {t("Log out")}
            </Btn>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
