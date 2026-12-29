import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

const ALL_ROUTES = [
  // 20 Public routes
  "/",
  "/explore-naneghat",
  "/destinations",
  "/stay-hotels",
  "/hotel-details/h1",
  "/hotel-booking",
  "/local-food",
  "/food-details/f1",
  "/food-cart",
  "/food-checkout",
  "/trekking-tours",
  "/package-details/p1",
  "/tour-booking",
  "/gallery",
  "/about-us",
  "/committee",
  "/reviews",
  "/contact",
  "/hotel-registration",
  "/vendor-registration",
  // 3 Login routes
  "/admin/login",
  "/hotel-owner/login",
  "/food-vendor/login",
  // 17 Admin routes
  "/admin/dashboard",
  "/admin/hotels",
  "/admin/rooms",
  "/admin/hotel-bookings",
  "/admin/vendors",
  "/admin/food-items",
  "/admin/food-orders",
  "/admin/tour-packages",
  "/admin/tour-bookings",
  "/admin/customers",
  "/admin/payments",
  "/admin/reviews",
  "/admin/committee",
  "/admin/gallery",
  "/admin/destinations",
  "/admin/reports",
  "/admin/website-settings",
  // 5 Hotel Owner routes
  "/hotel-owner/dashboard",
  "/hotel-owner/profile",
  "/hotel-owner/rooms",
  "/hotel-owner/bookings",
  "/hotel-owner/earnings",
  // 5 Food Vendor routes
  "/food-vendor/dashboard",
  "/food-vendor/profile",
  "/food-vendor/menu",
  "/food-vendor/orders",
  "/food-vendor/earnings",
];

describe("App routing", () => {
  it("matches all 50 dedicated routes without falling back to root not-found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    for (const path of ALL_ROUTES) {
      const matches = router.matchRoutes(path);
      const last = matches.at(-1);
      expect(last?.routeId, `Route ${path} should match`).not.toBe(rootRouteId);
    }
  });
});
