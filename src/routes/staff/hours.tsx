import { createFileRoute } from "@tanstack/react-router";

import { StaffHours } from "@/screens/staff/StaffScreens";

export const Route = createFileRoute("/staff/hours")({
  component: StaffHours,
});
