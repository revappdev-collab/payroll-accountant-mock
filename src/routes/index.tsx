import { createFileRoute } from "@tanstack/react-router";

import { HubScreen } from "@/screens/web/WebScreens";

export const Route = createFileRoute("/")({
  component: HubScreen,
});
