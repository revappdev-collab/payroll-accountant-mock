import { createFileRoute } from "@tanstack/react-router";

import { StaffProfile } from "@/screens/staff/StaffScreens";

export const Route = createFileRoute("/staff/profile")({
  component: StaffProfile,
});
