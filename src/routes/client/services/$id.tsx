import { createFileRoute } from "@tanstack/react-router";

import { ClientService } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client/services/$id")({
  component: function IdRoute() {
    const { id } = Route.useParams();
    return <ClientService key={id} id={id} />;
  },
});
