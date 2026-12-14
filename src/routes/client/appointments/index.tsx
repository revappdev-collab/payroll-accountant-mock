import { createFileRoute } from "@tanstack/react-router";

import { ClientAppointments } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client/appointments/")({
  component: ClientAppointments,
});
