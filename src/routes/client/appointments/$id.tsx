import { createFileRoute } from "@tanstack/react-router";

import { ClientAppointment } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client/appointments/$id")({
  component: function IdRoute() {
    const { id } = Route.useParams();
    return <ClientAppointment key={id} id={id} />;
  },
});
