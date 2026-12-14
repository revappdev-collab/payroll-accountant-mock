import { createFileRoute } from "@tanstack/react-router";

import { AdminLayout } from "@/screens/admin/AdminScreens";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});
