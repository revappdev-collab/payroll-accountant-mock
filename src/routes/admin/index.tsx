import { createFileRoute } from "@tanstack/react-router";

import { AdminOverview } from "@/screens/admin/AdminScreens";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});
