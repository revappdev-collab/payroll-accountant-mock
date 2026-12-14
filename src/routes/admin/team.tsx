import { createFileRoute } from "@tanstack/react-router";

import { AdminTeam } from "@/screens/admin/AdminScreens";

export const Route = createFileRoute("/admin/team")({
  component: AdminTeam,
});
