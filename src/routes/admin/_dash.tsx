import { Outlet, createFileRoute } from "@tanstack/react-router";
import { DashLayout, type DashNavItem } from "@/components/dash/DashLayout";
import { L } from "@/components/kit";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/admin/_dash")({
  component: AdminLayout,
});

function AdminLayout() {
  const db = useDb();
  const pendingHotels = db.hotels.filter((h) => h.status === "pending").length;
  const pendingVendors = db.vendors.filter((v) => v.status === "pending").length;
  const pendingHB = db.hotelBookings.filter((b) => b.status === "pending").length;
  const pendingFO = db.foodOrders.filter((o) => o.status === "pending").length;
  const pendingTB = db.tourBookings.filter((b) => b.status === "pending").length;
  const pendingReviews = db.reviews.filter((r) => r.status === "pending").length;

  const nav: DashNavItem[] = [
    { to: "/admin/dashboard", label: L("Dashboard Overview"), icon: "grid", group: L("Overview") },
    { to: "/admin/hotels", label: L("Hotel Management"), icon: "home", badge: pendingHotels, group: L("Stays & Hotels") },
    { to: "/admin/rooms", label: L("Room Management"), icon: "bed", group: L("Stays & Hotels") },
    { to: "/admin/hotel-bookings", label: L("Hotel Bookings"), icon: "calendar", badge: pendingHB, group: L("Stays & Hotels") },
    { to: "/admin/vendors", label: L("Food Vendors"), icon: "users", badge: pendingVendors, group: L("Food & Orders") },
    { to: "/admin/food-items", label: L("Food Management"), icon: "food", group: L("Food & Orders") },
    { to: "/admin/food-orders", label: L("Food Orders"), icon: "cart", badge: pendingFO, group: L("Food & Orders") },
    { to: "/admin/tour-packages", label: L("Tour Packages"), icon: "mountain", group: L("Treks & Tours") },
    { to: "/admin/tour-bookings", label: L("Tour Bookings"), icon: "compass", badge: pendingTB, group: L("Treks & Tours") },
    { to: "/admin/customers", label: L("Customers"), icon: "user", group: L("Operations") },
    { to: "/admin/payments", label: L("Payments"), icon: "card", group: L("Operations") },
    { to: "/admin/reports", label: L("Reports & Analytics"), icon: "chart", group: L("Operations") },
    { to: "/admin/reviews", label: L("Reviews"), icon: "star", badge: pendingReviews, group: L("Website & Samiti") },
    { to: "/admin/committee", label: L("Committee"), icon: "shield", group: L("Website & Samiti") },
    { to: "/admin/gallery", label: L("Gallery"), icon: "image", group: L("Website & Samiti") },
    { to: "/admin/destinations", label: L("Destinations"), icon: "pin", group: L("Website & Samiti") },
    { to: "/admin/website-settings", label: L("Website Content"), icon: "settings", group: L("Website & Samiti") },
  ];

  return (
    <DashLayout role="admin" portalTitle={L("Samiti Admin")} nav={nav}>
      <Outlet />
    </DashLayout>
  );
}
