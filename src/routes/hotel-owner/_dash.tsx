import { Outlet, createFileRoute } from "@tanstack/react-router";
import { DashLayout, type DashNavItem } from "@/components/dash/DashLayout";
import { L } from "@/components/kit";
import { useDb, useSession } from "@/lib/store";

export const Route = createFileRoute("/hotel-owner/_dash")({
  component: HotelOwnerLayout,
});

function HotelOwnerLayout() {
  const db = useDb();
  const session = useSession();
  const hid = session?.entityId || "h1";
  const pending = db.hotelBookings.filter((b) => b.hotelId === hid && b.status === "pending").length;

  const nav: DashNavItem[] = [
    { to: "/hotel-owner/dashboard", label: L("Overview"), icon: "grid" },
    { to: "/hotel-owner/profile", label: L("Hotel Profile"), icon: "home" },
    { to: "/hotel-owner/rooms", label: L("Room Management"), icon: "bed" },
    { to: "/hotel-owner/bookings", label: L("Booking Management"), icon: "calendar", badge: pending },
    { to: "/hotel-owner/earnings", label: L("Earnings & Reports"), icon: "chart" },
  ];

  return (
    <DashLayout role="hotel-owner" portalTitle={L("Hotel Owner Portal")} nav={nav}>
      <Outlet />
    </DashLayout>
  );
}
