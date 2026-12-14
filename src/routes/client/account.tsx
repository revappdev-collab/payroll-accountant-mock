import { createFileRoute } from "@tanstack/react-router";

import { ClientAccount } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client/account")({
  component: ClientAccount,
});
