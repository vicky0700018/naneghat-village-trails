import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/dash/LoginPage";
import { noindex } from "@/lib/seo";

export const Route = createFileRoute("/food-vendor/login")({
  head: () => noindex("Food Vendor Login"),
  component: () => <LoginPage role="food-vendor" title="Food Vendor Login" />,
});
