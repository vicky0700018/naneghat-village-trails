import beverage from "@/assets/beverage.jpg";
import caves from "@/assets/caves.jpg";
import culture from "@/assets/culture.jpg";
import family from "@/assets/family.jpg";
import farming from "@/assets/farming.jpg";
import hero from "@/assets/hero.jpg";
import hotel1 from "@/assets/hotel1.jpg";
import hotel2 from "@/assets/hotel2.jpg";
import hotel3 from "@/assets/hotel3.jpg";
import hotel4 from "@/assets/hotel4.jpg";
import jivdhan from "@/assets/jivdhan.jpg";
import naturewalk from "@/assets/naturewalk.jpg";
import pass from "@/assets/pass.jpg";
import photography from "@/assets/photography.jpg";
import pickle from "@/assets/pickle.jpg";
import pithla from "@/assets/pithla.jpg";
import room1 from "@/assets/room1.jpg";
import room2 from "@/assets/room2.jpg";
import snacks from "@/assets/snacks.jpg";
import sweets from "@/assets/sweets.jpg";
import thali from "@/assets/thali.jpg";
import thecha from "@/assets/thecha.jpg";
import traderoute from "@/assets/traderoute.jpg";
import trek from "@/assets/trek.jpg";
import viewpoint from "@/assets/viewpoint.jpg";
import village from "@/assets/village.jpg";
import waterfall from "@/assets/waterfall.jpg";
import zunka from "@/assets/zunka.jpg";

/**
 * Saved data refers to bundled photos by key ("img:hero") so that it keeps working when
 * build file names change. Anything else is treated as a URL or an uploaded data URL.
 */
const LIB: Record<string, string> = {
  hero, pass, traderoute, waterfall, jivdhan, caves, viewpoint, village,
  hotel1, hotel2, hotel3, hotel4, room1, room2,
  thali, pithla, zunka, thecha, snacks, pickle, sweets, beverage,
  trek, naturewalk, culture, family, photography, farming,
};

export const IMAGE_KEYS = Object.keys(LIB);

export const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8F5EB"/><stop offset="1" stop-color="#E9D9B0"/></linearGradient></defs><rect width="800" height="600" fill="url(#s)"/><circle cx="600" cy="170" r="54" fill="#D6A64F"/><path d="M0 430 180 250l90 80 130-170 150 190 90-70 160 150v170H0z" fill="#2B6B4C"/><path d="M0 500 150 380l120 90 140-120 170 130 220-110v230H0z" fill="#174D35"/><path d="M0 560 220 480l200 70 380-90v140H0z" fill="#103B2A"/></svg>`,
  );

export function img(v: string | undefined | null): string {
  if (!v) return FALLBACK_IMG;
  if (v.startsWith("img:")) return LIB[v.slice(4)] ?? FALLBACK_IMG;
  return v;
}
