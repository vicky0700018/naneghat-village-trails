import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/dash/LoginPage";
import { noindex } from "@/lib/seo";

export const Route = createFileRoute("/admin/login")({
  head: () => noindex("Admin Login"),
  component: () => <LoginPage role="admin" title="Admin Login" />,
});
