import { createFileRoute } from "@tanstack/react-router";

import { AdminAppointments } from "@/screens/admin/AdminScreens";

export const Route = createFileRoute("/admin/appointments")({
  component: AdminAppointments,
});
