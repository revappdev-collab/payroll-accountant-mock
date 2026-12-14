import { createFileRoute } from "@tanstack/react-router";

import { AdminClients } from "@/screens/admin/AdminScreens";

export const Route = createFileRoute("/admin/clients")({
  component: AdminClients,
});
