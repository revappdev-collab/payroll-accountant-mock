import { createFileRoute } from "@tanstack/react-router";

import { SignIn } from "@/screens/client/IntroScreens";

export const Route = createFileRoute("/client/sign-in")({
  component: SignIn,
});
