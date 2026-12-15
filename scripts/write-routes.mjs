// Generates the thin route files under src/routes. Run: node scripts/write-routes.mjs
import fs from "fs";
import path from "path";

const { staffSide, websitePage } = JSON.parse(fs.readFileSync("src/parts.json", "utf8"));

const C = "@/screens/client/ClientScreens",
  I = "@/screens/client/IntroScreens",
  H = "@/screens/client/ChatScreens",
  S = "@/screens/staff/StaffScreens",
  A = "@/screens/admin/AdminScreens",
  W = "@/screens/web/WebScreens";

// [file, route path, component, module, kind]  kind: "id" = $id param, "service" = ?service= search
const routes = [
  ["index", "/", "HubScreen", W],
  ["book", "/book", "BookPage", W, "service"],
  ["client", "/client", "ClientLayout", C],
  ["client/welcome", "/client/welcome", "Welcome", I],
  ["client/sign-in", "/client/sign-in", "SignIn", I],
  ["client/sign-up", "/client/sign-up", "SignUp", I],
  ["client/index", "/client/", "ClientHome", C],
  ["client/book", "/client/book", "ClientBook", C, "service"],
  ["client/appointments/index", "/client/appointments/", "ClientAppointments", C],
  ["client/appointments/$id", "/client/appointments/$id", "ClientAppointment", C, "id"],
  ["client/services/index", "/client/services/", "ClientServices", C],
  ["client/services/$id", "/client/services/$id", "ClientService", C, "id"],
  ["client/chat/index", "/client/chat/", "ClientChats", H],
  ["client/chat/$id", "/client/chat/$id", "ClientChat", H, "id"],
  ["client/notifications", "/client/notifications", "ClientNotifications", C],
  ["client/account", "/client/account", "ClientAccount", C],
  ["staff", "/staff", "StaffLayout", S],
  ["staff/index", "/staff/", "StaffSchedule", S],
  ["staff/requests", "/staff/requests", "StaffRequests", S],
  ["staff/hours", "/staff/hours", "StaffHours", S],
  ["staff/profile", "/staff/profile", "StaffProfile", S],
  ["staff/$id", "/staff/$id", "StaffAppointment", S, "id"],
  ["admin", "/admin", "AdminLayout", A],
  ["admin/index", "/admin/", "AdminOverview", A],
  ["admin/calendar", "/admin/calendar", "AdminCalendar", A],
  ["admin/appointments", "/admin/appointments", "AdminAppointments", A],
  ["admin/clients", "/admin/clients", "AdminClients", A],
  ["admin/team", "/admin/team", "AdminTeam", A],
  ["admin/settings", "/admin/settings", "AdminSettings", A],
].filter(
  ([file, , , from]) =>
    (staffSide || (from !== S && from !== A)) && (websitePage || file !== "book"),
);
if (!websitePage) fs.rmSync("src/routes/book.tsx", { force: true });
// With only the client app on, "/" skips the start page and opens the phone frame.
const onlyClient = !staffSide && !websitePage;

if (!staffSide)
  for (const d of ["staff", "staff.tsx", "admin", "admin.tsx"])
    fs.rmSync(path.join("src/routes", d), { recursive: true, force: true });

for (const [file, route, comp, from, kind] of routes) {
  const body =
    file === "index" && onlyClient
      ? `  beforeLoad: () => {\n    throw redirect({ href: "/client/preview.html" });\n  },\n`
      : kind === "id"
        ? `  component: function IdRoute() {\n    const { id } = Route.useParams();\n    return <${comp} key={id} id={id} />;\n  },\n`
        : kind === "service"
          ? `  validateSearch: (s: Record<string, unknown>): { service?: string } => ({\n    service: typeof s.service === "string" ? s.service : undefined,\n  }),\n  component: function BookRoute() {\n    const { service } = Route.useSearch();\n    return <${comp} service={service} />;\n  },\n`
          : `  component: ${comp},\n`;
  const full = path.join("src/routes", `${file}.tsx`);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(
    full,
    `import { createFileRoute${body.includes("redirect(") ? ", redirect" : ""} } from "@tanstack/react-router";\n\n${body.includes(comp) ? `import { ${comp} } from "${from}";\n\n` : ""}export const Route = createFileRoute("${route}")({\n${body}});\n`,
  );
}
console.log(`${routes.length} routes written`);
