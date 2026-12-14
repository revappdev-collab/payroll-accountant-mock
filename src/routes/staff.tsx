import { createFileRoute } from "@tanstack/react-router";

import { StaffLayout } from "@/screens/staff/StaffScreens";

export const Route = createFileRoute("/staff")({
  component: StaffLayout,
});
