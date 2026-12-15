import { createFileRoute } from "@tanstack/react-router";

import { ClientChats } from "@/screens/client/ChatScreens";

export const Route = createFileRoute("/client/chat/")({
  component: ClientChats,
});
