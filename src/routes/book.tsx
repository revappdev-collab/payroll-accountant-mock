import { createFileRoute } from "@tanstack/react-router";

import { BookPage } from "@/screens/web/WebScreens";

export const Route = createFileRoute("/book")({
  validateSearch: (s: Record<string, unknown>): { service?: string } => ({
    service: typeof s.service === "string" ? s.service : undefined,
  }),
  component: function BookRoute() {
    const { service } = Route.useSearch();
    return <BookPage service={service} />;
  },
});
