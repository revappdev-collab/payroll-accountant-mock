import { createFileRoute } from "@tanstack/react-router";

import { StaffRequests } from "@/screens/staff/StaffScreens";

export const Route = createFileRoute("/staff/requests")({
  component: StaffRequests,
});
