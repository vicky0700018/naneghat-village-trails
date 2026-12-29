import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/dash/LoginPage";
import { noindex } from "@/lib/seo";

export const Route = createFileRoute("/hotel-owner/login")({
  head: () => noindex("Hotel Owner Login"),
  component: () => <LoginPage role="hotel-owner" title="Hotel Owner Login" />,
});
