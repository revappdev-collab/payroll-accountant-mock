import { createFileRoute } from "@tanstack/react-router";

import { StaffSchedule } from "@/screens/staff/StaffScreens";

export const Route = createFileRoute("/staff/")({
  component: StaffSchedule,
});
