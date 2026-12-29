import { mutate } from "./store";
import { uid } from "./format";
import type { Person } from "./types";

const L = (s: string) => s;

export const FOOD_CATS = [
  { id: "thali", label: L("Traditional Maharashtrian Thali") },
  { id: "pithla", label: L("Pithla Bhakri") },
  { id: "zunka", label: L("Zunka Bhakri") },
  { id: "thecha", label: L("Thecha") },
  { id: "snacks", label: L("Local Snacks") },
  { id: "pickles", label: L("Homemade Pickles") },
  { id: "sweets", label: L("Traditional Sweets") },
  { id: "beverages", label: L("Local Beverages") },
] as const;
export const foodCatLabel = (id: string) => FOOD_CATS.find((c) => c.id === id)?.label ?? id;

export const AMENITIES = [
  L("Home-cooked meals"),
  L("Mountain view"),
  L("Parking"),
  L("Hot water"),
  L("Bonfire"),
  L("Guided treks"),
  L("Wi-Fi"),
  L("Farm tour"),
];

export const GALLERY_CATS = [
  { id: "nature", label: L("Nature") },
  { id: "culture", label: L("Culture") },
  { id: "tourism", label: L("Tourism") },
  { id: "stay", label: L("Stays") },
  { id: "food", label: L("Food") },
] as const;

export const HOME_SECTIONS = [
  { id: "about", label: L("About Naneghat Gramparyatan") },
  { id: "attractions", label: L("Popular Tourist Attractions") },
  { id: "hotels", label: L("Featured Hotels & Homestays") },
  { id: "food", label: L("Authentic Local Food") },
  { id: "adventure", label: L("Trekking & Adventure Experiences") },
  { id: "packages", label: L("Popular Tour Packages") },
  { id: "why", label: L("Why Visit Naneghat?") },
  { id: "village", label: L("Local Village Experiences") },
  { id: "reviews", label: L("Customer Reviews & Testimonials") },
  { id: "gallery", label: L("Gallery – Nature, Culture & Tourism") },
  { id: "partner", label: L("Become a Tourism Partner") },
  { id: "cta", label: L("Plan Your Visit") },
] as const;

/** Remembers a guest the first time they book or order (matched by mobile number). */
export function saveCustomer(p: Person) {
  const mobile = p.mobile.replace(/\D/g, "").slice(-10);
  mutate((db) => {
    if (db.customers.some((c) => c.mobile.replace(/\D/g, "").slice(-10) === mobile)) return db;
    return { ...db, customers: [{ id: uid("C"), name: p.name.trim(), mobile, email: p.email.trim(), createdAt: new Date().toISOString() }, ...db.customers] };
  });
}
