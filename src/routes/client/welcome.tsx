import { createFileRoute } from "@tanstack/react-router";

import { Welcome } from "@/screens/client/IntroScreens";

export const Route = createFileRoute("/client/welcome")({
  component: Welcome,
});
