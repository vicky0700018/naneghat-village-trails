import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Empty, Field, Icon, Input, Select } from "@/components/kit";
import { HotelCard, PageHero, Section } from "@/components/site/blocks";
import { addDays, todayIso } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { nightsBetween, roomsFree } from "@/lib/logic";
import { nums, strs } from "@/lib/search";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/_site/stay-hotels")({
  validateSearch: (s: Record<string, unknown>) => ({ ...strs(s, ["in", "out", "q", "sort"] as const), ...nums(s, ["guests"] as const) }),
  head: () => seo("Hotels & Homestays", "Browse Samiti-approved homestays, cottages and farm stays near Naneghat. Check room prices, capacity and availability, and send a booking request."),
  component: Stays,
});

function Stays() {
  const { t } = useT();
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(search.q ?? "");
  const set = (change: Partial<typeof search>) => navigate({ to: ".", search: (prev) => ({ ...prev, ...change }), replace: true, resetScroll: false });
  const guests = Math.max(1, search.guests ?? 1);
  const hasDates = !!search.in && !!search.out && nightsBetween(search.in, search.out) > 0;
  const today = todayIso();

  const rows = db.hotels
    .filter((h) => h.status === "approved")
    .map((h) => {
      const rooms = db.rooms.filter((r) => r.hotelId === h.id && r.available);
      const fit = rooms.filter((r) => {
        const free = hasDates ? roomsFree(r, db.hotelBookings, search.in ?? "", search.out ?? "") : r.total;
        return h.available && free * r.capacity >= guests;
      });
      return { h, ok: fit.length > 0, from: rooms.length ? Math.min(...rooms.map((r) => r.price)) : 0 };
    })
    .filter(({ h }) => (h.name.en + " " + h.name.mr + " " + h.location.en + " " + h.location.mr).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (search.sort === "price" ? a.from - b.from : search.sort === "price-desc" ? b.from - a.from : b.h.rating - a.h.rating));
  const available = rows.filter((r) => r.ok);

  return (
    <>
      <PageHero image="img:hotel2" eyebrow={t("Stay & Hotels")} title={t("Hotels & homestays near Naneghat")} subtitle={t("Every stay is run by a local family and approved by the Samiti.")} />
      <Section>
        <div className="mb-8 grid gap-4 rounded-3xl border bg-card p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-5">
          <Field label={t("Check-in")}>
            <Input type="date" min={today} value={search.in ?? ""} onChange={(e) => set({ in: e.target.value, ...(search.out && search.out <= e.target.value ? { out: addDays(e.target.value, 1) } : {}) })} />
          </Field>
          <Field label={t("Check-out")}>
            <Input type="date" min={search.in ? addDays(search.in, 1) : today} value={search.out ?? ""} onChange={(e) => set({ out: e.target.value })} />
          </Field>
          <Field label={t("Guests")}>
            <Input type="number" min={1} max={20} value={guests} onChange={(e) => set({ guests: Math.max(1, Number(e.target.value) || 1) })} />
          </Field>
          <Field label={t("Search")}>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Name or location")} />
          </Field>
          <Field label={t("Sort by")}>
            <Select value={search.sort ?? "rating"} onChange={(e) => set({ sort: e.target.value })}>
              <option value="rating">{t("Top rated")}</option>
              <option value="price">{t("Price: low to high")}</option>
              <option value="price-desc">{t("Price: high to low")}</option>
            </Select>
          </Field>
        </div>
        <p className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
          <Icon name="info" size={15} />
          {hasDates ? `${available.length} ${t("stays available for your dates and guests")}` : t("Select dates to check availability for your stay.")}
        </p>
        {rows.length === 0 ? (
          <Empty icon="bed" title={t("No stays found")} text={t("Try a different search.")}>
            <Btn variant="outline" onClick={() => setQ("")}>{t("Clear search")}</Btn>
          </Empty>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map(({ h, ok }) => (
              <div key={h.id} className={ok ? "" : "opacity-60"}>
                <HotelCard h={h} />
                {!ok && <p className="mt-2 text-center text-xs font-semibold text-destructive">{t("Not available for the selected dates or guests")}</p>}
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
