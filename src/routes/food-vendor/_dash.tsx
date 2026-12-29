import { Outlet, createFileRoute } from "@tanstack/react-router";
import { DashLayout, type DashNavItem } from "@/components/dash/DashLayout";
import { L } from "@/components/kit";
import { useDb, useSession } from "@/lib/store";

export const Route = createFileRoute("/food-vendor/_dash")({
  component: FoodVendorLayout,
});

function FoodVendorLayout() {
  const db = useDb();
  const session = useSession();
  const vid = session?.entityId || "v1";
  const pending = db.foodOrders.filter((o) => o.vendorId === vid && o.status === "pending").length;

  const nav: DashNavItem[] = [
    { to: "/food-vendor/dashboard", label: L("Overview"), icon: "grid" },
    { to: "/food-vendor/profile", label: L("Vendor Profile"), icon: "user" },
    { to: "/food-vendor/menu", label: L("Food Menu Management"), icon: "food" },
    { to: "/food-vendor/orders", label: L("Order Management"), icon: "cart", badge: pending },
    { to: "/food-vendor/earnings", label: L("Earnings & Reports"), icon: "chart" },
  ];

  return (
    <DashLayout role="food-vendor" portalTitle={L("Food Vendor Portal")} nav={nav}>
      <Outlet />
    </DashLayout>
  );
}
