import { createFileRoute } from "@tanstack/react-router";

import { AdminSettings } from "@/screens/admin/AdminScreens";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettings,
});
