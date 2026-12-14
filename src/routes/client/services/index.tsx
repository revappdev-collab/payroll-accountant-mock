import { createFileRoute } from "@tanstack/react-router";

import { ClientServices } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client/services/")({
  component: ClientServices,
});
