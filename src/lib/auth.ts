import type { Role, Session } from "./types";

/** Demo sign-in only: the credentials are shown on the login pages and checked in the browser. */
export const DEMO: Record<Role, { email: string; password: string; name: string; entityId: string; home: "/admin/dashboard" | "/hotel-owner/dashboard" | "/food-vendor/dashboard"; login: "/admin/login" | "/hotel-owner/login" | "/food-vendor/login" }> = {
  admin: { email: "admin@naneghat.demo", password: "Admin@123", name: "Samiti Admin", entityId: "", home: "/admin/dashboard", login: "/admin/login" },
  "hotel-owner": { email: "hotel@naneghat.demo", password: "Hotel@123", name: "Hotel Owner", entityId: "h1", home: "/hotel-owner/dashboard", login: "/hotel-owner/login" },
  "food-vendor": { email: "vendor@naneghat.demo", password: "Vendor@123", name: "Food Vendor", entityId: "v1", home: "/food-vendor/dashboard", login: "/food-vendor/login" },
};

export function checkLogin(role: Role, email: string, password: string): Session | null {
  const d = DEMO[role];
  if (email.trim().toLowerCase() !== d.email || password !== d.password) return null;
  return { role, email: d.email, name: d.name, entityId: d.entityId };
}
