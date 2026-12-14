import { createFileRoute } from "@tanstack/react-router";

import { SignUp } from "@/screens/client/IntroScreens";

export const Route = createFileRoute("/client/sign-up")({
  component: SignUp,
});
