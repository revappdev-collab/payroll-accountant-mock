import { createFileRoute } from "@tanstack/react-router";

import { ClientBook } from "@/screens/client/ClientScreens";

export const Route = createFileRoute("/client/book")({
  validateSearch: (s: Record<string, unknown>): { service?: string } => ({
    service: typeof s.service === "string" ? s.service : undefined,
  }),
  component: function BookRoute() {
    const { service } = Route.useSearch();
    return <ClientBook service={service} />;
  },
});
