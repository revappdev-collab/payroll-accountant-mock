import { createFileRoute } from "@tanstack/react-router";

import { ClientHome } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client/")({
  component: ClientHome,
});
