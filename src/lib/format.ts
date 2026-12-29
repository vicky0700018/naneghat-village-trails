import type { Lang } from "./types";

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export function fmtDate(iso: string, lang: Lang = "en"): string {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "mr" ? "mr-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const todayIso = () => isoDay(new Date());
export function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
}

/** Only call from event handlers or effects (never at module scope). */
export function uid(prefix: string): string {
  return (
    prefix +
    "-" +
    Date.now().toString(36).slice(-5).toUpperCase() +
    Math.floor(Math.random() * 1296)
      .toString(36)
      .toUpperCase()
      .padStart(2, "0")
  );
}
export const txn = () => "DEMO" + uid("TXN").replace("-", "");

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
export const isMobile = (s: string) => /^[6-9]\d{9}$/.test(s.replace(/[\s+-]/g, "").replace(/^91(?=\d{10}$)/, ""));
