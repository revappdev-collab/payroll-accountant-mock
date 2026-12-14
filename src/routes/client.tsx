import { createFileRoute } from "@tanstack/react-router";

import { ClientLayout } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client")({
  component: ClientLayout,
});
