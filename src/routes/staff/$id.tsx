import { createFileRoute } from "@tanstack/react-router";

import { StaffAppointment } from "@/screens/staff/StaffScreens";

export const Route = createFileRoute("/staff/$id")({
  component: function IdRoute() {
    const { id } = Route.useParams();
    return <StaffAppointment key={id} id={id} />;
  },
});
