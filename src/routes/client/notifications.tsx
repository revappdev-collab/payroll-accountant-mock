import { createFileRoute } from "@tanstack/react-router";

import { ClientNotifications } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client/notifications")({
  component: ClientNotifications,
});
