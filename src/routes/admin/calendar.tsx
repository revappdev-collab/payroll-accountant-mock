import { createFileRoute } from "@tanstack/react-router";

import { AdminCalendar } from "@/screens/admin/AdminScreens";

export const Route = createFileRoute("/admin/calendar")({
  component: AdminCalendar,
});
