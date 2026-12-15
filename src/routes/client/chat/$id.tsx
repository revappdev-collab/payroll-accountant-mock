import { createFileRoute } from "@tanstack/react-router";

import { ClientChat } from "@/screens/client/ChatScreens";

export const Route = createFileRoute("/client/chat/$id")({
  component: function IdRoute() {
    const { id } = Route.useParams();
    return <ClientChat key={id} id={id} />;
  },
});
