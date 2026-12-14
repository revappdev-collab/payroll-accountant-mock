import { Link, Outlet } from "@tanstack/react-router";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  ListChecks,
  Plus,
  Search,
  Settings2,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { ModeIcon, TimePicker } from "@/components/Booking";
import {
  Avatar,
  Badge,
  Btn,
  Field,
  Logo,
  Sheet,
  StatusBadge,
  Toggle,
  field,
} from "@/components/kit";
import { addDays, dayName, fmt, longDay, monday, parse, time, today, workday } from "@/lib/dates";
import { byTime, isLive, openSlots, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { HoursEditor } from "@/screens/staff/StaffScreens";
import { MODES, STATUS } from "@/mock/data";
import type { Appointment, Mode, Service, Status } from "@/mock/types";

/* ───────────────────────────── Frame ───────────────────────────── */

export function AdminLayout() {
  const { state } = useStore();
  const waiting = state.appts.filter((a) => a.status === "requested" && a.date >= today()).length;
  const nav: { to: string; label: string; icon: LucideIcon; badge?: number; exact?: boolean }[] = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { to: "/admin/calendar", label: "Calendar", icon: CalendarDays },
    { to: "/admin/appointments", label: "Appointments", icon: ListChecks, badge: waiting },
    { to: "/admin/clients", label: "Clients", icon: Users },
    { to: "/admin/team", label: "Services and team", icon: UsersRound },
    { to: "/admin/settings", label: "Booking rules", icon: Settings2 },
  ];
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="bg-navy text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col">
        <a href="/" className="block px-5 pb-3 pt-4 lg:py-6">
          <Logo className="w-36 lg:w-44" />
        </a>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.exact ?? false }}
              className="flex h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-white/75 hover:bg-white/8"
              activeProps={{ className: "!bg-white/12 !text-white" }}
            >
              <n.icon className="size-[18px]" />
              <span className="flex-1 whitespace-nowrap">{n.label}</span>
              {!!n.badge && (
                <span className="tabular rounded-full bg-red px-1.5 text-xs leading-5 text-white">
                  {n.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-8">
        <div className="mx-auto max-w-[1240px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const PageHead = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <h1 className="wide text-3xl font-bold">{title}</h1>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);
const Panel = ({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section className={cn("overflow-hidden rounded-xl border bg-paper", className)}>
    {title && (
      <div className="flex min-h-13 items-center justify-between gap-3 border-b px-4 py-2.5">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);
const th = "whitespace-nowrap px-4 py-2.5 text-left text-xs font-semibold text-soft";
const td = "px-4 py-3";
const select = "h-10 rounded-lg border bg-paper px-3 text-sm font-semibold";

/* ───────────────────────── Appointment detail ───────────────────────── */

function ApptSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { state, service, person, clientOf, setStatus, reschedule } = useStore();
  const [moving, setMoving] = useState(false);
  const [staffId, setStaffId] = useState("any");
  const [pick, setPick] = useState<{ date: string; start: number; staffId: string } | null>(null);
  const a = state.appts.find((x) => x.id === id)!;
  const c = clientOf(a.clientId);
  const open = a.status === "requested" || a.status === "confirmed";
  const people = state.staff.filter((p) => p.services.includes(a.serviceId));
  return (
    <Sheet page title={moving ? "Pick a new time" : `${c.business}, ${a.id}`} onClose={onClose}>
      {moving ? (
        <>
          <select
            aria-label="Accountant"
            value={staffId}
            onChange={(e) => {
              setStaffId(e.target.value);
              setPick(null);
            }}
            className={cn(select, "mb-4 w-full")}
          >
            <option value="any">Anyone available</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <TimePicker
            key={staffId}
            serviceId={a.serviceId}
            staffId={staffId}
            value={pick}
            onPick={setPick}
            ignore={a.id}
          />
          <div className="mt-5 flex gap-2">
            <Btn variant="outline" onClick={() => setMoving(false)}>
              Back
            </Btn>
            <Btn
              full
              disabled={!pick}
              onClick={() => {
                reschedule(a.id, pick!.date, pick!.start, pick!.staffId);
                toast.success("Appointment moved");
                onClose();
              }}
            >
              {pick ? `Move to ${dayName(pick.date)}, ${time(pick.start)}` : "Pick a time"}
            </Btn>
          </div>
        </>
      ) : (
        <div className="space-y-4 text-sm">
          <StatusBadge status={a.status} />
          <dl className="divide-y rounded-xl border">
            {[
              ["When", `${longDay(a.date)}, ${time(a.start)} to ${time(a.start + a.minutes)}`],
              ["Service", service(a.serviceId).name],
              ["With", person(a.staffId).name],
              ["Meeting", MODES[a.mode].name],
              ["Contact", `${c.contact}, ${c.email}`],
              ["Client note", a.note || "None"],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3 px-3.5 py-2.5">
                <dt className="w-24 shrink-0 text-soft">{k}</dt>
                <dd className="min-w-0 break-words font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {open && (
            <div className="flex flex-wrap gap-2">
              {a.status === "requested" && (
                <Btn
                  onClick={() => {
                    setStatus(a.id, "confirmed");
                    toast.success("Appointment confirmed");
                  }}
                >
                  Confirm
                </Btn>
              )}
              <Btn variant="outline" onClick={() => setMoving(true)}>
                Move or reassign
              </Btn>
              <Btn
                variant="danger"
                onClick={() => {
                  setStatus(a.id, "cancelled");
                  toast.success("Appointment cancelled");
                  onClose();
                }}
              >
                Cancel appointment
              </Btn>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}

function NewAppt({ onClose }: { onClose: () => void }) {
  const { state, book, service } = useStore();
  const services = state.services.filter((s) => s.active);
  const [clientId, setClient] = useState(state.clients[0].id);
  const [sid, setSid] = useState(services[0]?.id ?? "");
  const [mode, setMode] = useState<Mode>("video");
  const [pick, setPick] = useState<{ date: string; start: number; staffId: string } | null>(null);
  if (!sid)
    return (
      <Sheet page title="New appointment" onClose={onClose}>
        <p className="text-sm">Turn on a service first.</p>
      </Sheet>
    );
  const modes = service(sid).modes;
  const m = modes.includes(mode) ? mode : modes[0];
  return (
    <Sheet page title="New appointment" onClose={onClose}>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Field label="Client">
          <select className={field} value={clientId} onChange={(e) => setClient(e.target.value)}>
            {state.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.business}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Service">
          <select
            className={field}
            value={sid}
            onChange={(e) => {
              setSid(e.target.value);
              setPick(null);
            }}
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Meeting">
          <select className={field} value={m} onChange={(e) => setMode(e.target.value as Mode)}>
            {modes.map((x) => (
              <option key={x} value={x}>
                {MODES[x].name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <TimePicker key={sid} serviceId={sid} staffId="any" value={pick} onPick={setPick} />
      <Btn
        full
        size="lg"
        className="mt-5"
        disabled={!pick}
        onClick={() => {
          if (book({ serviceId: sid, ...pick!, mode: m, note: "" }, clientId)) {
            toast.success("Appointment added");
            onClose();
          } else toast.error("That time was just taken. Pick another one.");
        }}
      >
        {pick ? `Add for ${dayName(pick.date)}, ${time(pick.start)}` : "Pick a time"}
      </Btn>
    </Sheet>
  );
}

/* ───────────────────────────── Overview ───────────────────────────── */

export function AdminOverview() {
  const { state, service, person, clientOf, setStatus } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const day = workday(today(), 0);
  const todays = state.appts.filter((a) => a.date === day && a.status !== "cancelled").sort(byTime);
  const waiting = state.appts
    .filter((a) => a.status === "requested" && a.date >= today())
    .sort(byTime);
  const week = [0, 1, 2, 3, 4].map((i) => addDays(monday(day), i));
  const per = week.map((d) => state.appts.filter((a) => a.date === d && isLive(a)).length);
  const max = Math.max(4, ...per);
  const first = state.services.find((s) => s.active);
  const openToday = first
    ? openSlots(state, { date: day, serviceId: first.id, staffId: "any" }).length
    : 0;

  return (
    <>
      <PageHead title={longDay(day)} />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.25fr]">
        <section className="rounded-xl bg-navy p-5 text-white">
          <h2 className="font-semibold">Appointments this week</h2>
          <div
            className="mt-5 flex h-48 items-end gap-3"
            role="img"
            aria-label={week.map((d, i) => `${fmt(d, { weekday: "long" })} ${per[i]}`).join(", ")}
          >
            {week.map((d, i) => (
              <div key={d} className="flex h-full flex-1 flex-col items-center justify-end">
                <span className="tabular mb-1.5 text-lg font-bold">{per[i]}</span>
                <span
                  className="bar w-full max-w-14"
                  style={{
                    height: 10 + (per[i] / max) * 115,
                    ["--bar-a" as string]: d === day ? "#962934" : "#14608a",
                    ["--bar-b" as string]: d === day ? "#e5262a" : "#31c1eb",
                  }}
                />
                <span className={cn("mt-2 text-sm", d === day ? "font-bold" : "text-white/70")}>
                  {fmt(d, { weekday: "short" })}
                </span>
              </div>
            ))}
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
            {[
              ["This day", todays.length],
              ["To confirm", waiting.length],
              ["Open times left", openToday],
            ].map(([k, v]) => (
              <div key={k}>
                <dd className="tabular wide text-2xl font-bold">{v}</dd>
                <dt className="text-sm text-white/70">{k}</dt>
              </div>
            ))}
          </dl>
        </section>
        <Panel
          title="Waiting for an answer"
          action={
            <Link to="/admin/appointments" className="text-sm font-semibold text-cyan-deep">
              See all
            </Link>
          }
        >
          <ul className="divide-y text-sm">
            {waiting.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <button onClick={() => setOpen(a.id)} className="min-w-48 flex-1 text-left">
                  <b className="block">{clientOf(a.clientId).business}</b>
                  <span className="text-soft">
                    {service(a.serviceId).name} with {person(a.staffId).name}
                  </span>
                </button>
                <span className="tabular">
                  {dayName(a.date)}, {time(a.start)}
                </span>
                <Btn
                  size="sm"
                  onClick={() => {
                    setStatus(a.id, "confirmed");
                    toast.success("Appointment confirmed");
                  }}
                >
                  Confirm
                </Btn>
              </li>
            ))}
            {!waiting.length && <li className="p-5 text-soft">Every request has been answered.</li>}
          </ul>
        </Panel>
      </div>
      <Panel title="On the calendar" className="mt-4">
        <ApptTable list={todays} onOpen={setOpen} />
      </Panel>
      {open && <ApptSheet id={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function ApptTable({
  list,
  onOpen,
  withDate,
}: {
  list: Appointment[];
  onOpen: (id: string) => void;
  withDate?: boolean;
}) {
  const { service, person, clientOf } = useStore();
  if (!list.length) return <p className="p-6 text-sm text-soft">No appointments here.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b bg-ground">
          <tr>
            {["Time", "Client", "Service", "With", "Meeting", "Status"].map((h) => (
              <th key={h} className={th}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {list.map((a) => (
            <tr key={a.id} className="hover:bg-ground">
              <td className={cn(td, "tabular whitespace-nowrap font-semibold")}>
                {withDate && <span className="block font-normal text-soft">{dayName(a.date)}</span>}
                {time(a.start)}
              </td>
              <td className={td}>
                <button
                  onClick={() => onOpen(a.id)}
                  className="text-left font-semibold underline decoration-line underline-offset-4 hover:decoration-ink"
                >
                  {clientOf(a.clientId).business}
                </button>
                <span className="block text-soft">{clientOf(a.clientId).contact}</span>
              </td>
              <td className={td}>{service(a.serviceId).name}</td>
              <td className={cn(td, "whitespace-nowrap")}>{person(a.staffId).name}</td>
              <td className={cn(td, "whitespace-nowrap")}>
                <span className="flex items-center gap-2">
                  <ModeIcon mode={a.mode} className="size-4 text-cyan-deep" />
                  {MODES[a.mode].name}
                </span>
              </td>
              <td className={td}>
                <StatusBadge status={a.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ───────────────────────────── Calendar ───────────────────────────── */

export function AdminCalendar() {
  const { state, service, person, clientOf } = useStore();
  const [from, setFrom] = useState(monday(workday(today(), 0)));
  const [who, setWho] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [add, setAdd] = useState(false);
  const days = [0, 1, 2, 3, 4].map((i) => addDays(from, i));
  const START = 8,
    END = 21,
    PX = 60;
  const people = state.staff.filter((p) => who === "all" || p.id === who);

  return (
    <>
      <PageHead title="Calendar">
        <select
          aria-label="Accountant"
          className={select}
          value={who}
          onChange={(e) => setWho(e.target.value)}
        >
          <option value="all">Whole team</option>
          {state.staff.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <div className="flex items-center rounded-lg border bg-paper">
          <button
            aria-label="Previous week"
            onClick={() => setFrom(addDays(from, -7))}
            className="grid size-10 place-items-center"
          >
            <ChevronLeft className="size-5" />
          </button>
          <span className="tabular min-w-32 text-center text-sm font-semibold">
            {fmt(days[0], { month: "short", day: "numeric" })} to{" "}
            {fmt(days[4], { month: "short", day: "numeric" })}
          </span>
          <button
            aria-label="Next week"
            onClick={() => setFrom(addDays(from, 7))}
            className="grid size-10 place-items-center"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
        <Btn onClick={() => setAdd(true)}>
          <Plus className="size-4" />
          New appointment
        </Btn>
      </PageHead>
      <div className="mb-3 flex flex-wrap gap-4 text-sm">
        {people.map((p) => (
          <span key={p.id} className="flex items-center gap-2">
            <i className="size-3 rounded-sm" style={{ background: p.color }} />
            {p.name}
          </span>
        ))}
        <span className="flex items-center gap-2 text-soft">
          <i className="size-3 rounded-sm border-2 border-dashed border-soft" />
          Awaiting confirmation
        </span>
      </div>
      <Panel>
        <div className="overflow-x-auto">
          <div className="grid min-w-[860px] grid-cols-[56px_repeat(5,1fr)]">
            <div className="border-b" />
            {days.map((d) => (
              <div
                key={d}
                className={cn("border-b border-l px-3 py-2.5", d === today() && "bg-red-tint")}
              >
                <span className="text-sm text-soft">{fmt(d, { weekday: "short" })}</span>{" "}
                <b className="tabular">{parse(d).getDate()}</b>
              </div>
            ))}
            <div className="relative" style={{ height: (END - START) * PX }}>
              {Array.from({ length: END - START }, (_, i) => (
                <span
                  key={i}
                  className="tabular absolute right-2 text-xs text-soft"
                  style={{ top: i * PX + 4 }}
                >
                  {time((START + i) * 60).replace(":00", "")}
                </span>
              ))}
            </div>
            {days.map((d) => (
              <div
                key={d}
                className="relative border-l"
                style={{
                  height: (END - START) * PX,
                  background: `repeating-linear-gradient(to bottom, #d7e0ea 0 1px, transparent 1px ${PX}px)`,
                }}
              >
                {people.map((p, col) => {
                  const pos = (s: number, e: number) => ({
                    top: ((s - START * 60) / 60) * PX + 1,
                    height: ((e - s) / 60) * PX - 2,
                    left: `calc(${(col / people.length) * 100}% + 2px)`,
                    width: `calc(${100 / people.length}% - 4px)`,
                  });
                  return (
                    <div key={p.id}>
                      {state.blocks
                        .filter((b) => b.staffId === p.id && b.date === d)
                        .map((b) => (
                          <span
                            key={b.id}
                            title={`${p.name}: ${b.reason}`}
                            className="absolute overflow-hidden rounded bg-fill px-1.5 py-1 text-[11px] text-soft"
                            style={pos(b.start, b.end)}
                          >
                            {b.reason}
                          </span>
                        ))}
                      {state.appts
                        .filter((a) => a.staffId === p.id && a.date === d && isLive(a))
                        .map((a) => {
                          const req = a.status === "requested";
                          return (
                            <button
                              key={a.id}
                              onClick={() => setOpen(a.id)}
                              aria-label={`${time(a.start)} ${clientOf(a.clientId).business}, ${service(a.serviceId).name} with ${person(a.staffId).name}`}
                              title={`${time(a.start)} ${clientOf(a.clientId).business}`}
                              className={cn(
                                "absolute overflow-hidden rounded px-1.5 py-1 text-left text-[11px] leading-tight",
                                req ? "border-2 border-dashed bg-paper text-ink" : "text-white",
                              )}
                              style={{
                                ...pos(a.start, a.start + a.minutes),
                                ...(req ? { borderColor: p.color } : { background: p.color }),
                              }}
                            >
                              <b className="line-clamp-2">{clientOf(a.clientId).business}</b>
                            </button>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </Panel>
      {open && <ApptSheet id={open} onClose={() => setOpen(null)} />}
      {add && <NewAppt onClose={() => setAdd(false)} />}
    </>
  );
}

/* ──────────────────────────── Appointments ──────────────────────────── */

export function AdminAppointments() {
  const { state, clientOf } = useStore();
  const [f, setF] = useState<Status | "upcoming" | "all">("upcoming");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [add, setAdd] = useState(false);
  const list = state.appts
    .filter(
      (a) =>
        (f === "all" ||
          (f === "upcoming"
            ? a.date >= today() &&
              (a.status === "requested" || a.status === "confirmed" || a.status === "in_progress")
            : a.status === f)) &&
        `${clientOf(a.clientId).business} ${clientOf(a.clientId).contact} ${a.id}`
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort(byTime);
  return (
    <>
      <PageHead title="Appointments">
        <label className="flex h-10 items-center gap-2 rounded-lg border bg-paper px-3">
          <Search className="size-4 text-soft" />
          <input
            aria-label="Search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Client or number"
            className="w-36 bg-transparent text-sm outline-none"
          />
        </label>
        <select
          aria-label="Show"
          className={select}
          value={f}
          onChange={(e) => setF(e.target.value as typeof f)}
        >
          <option value="upcoming">Upcoming</option>
          {(Object.keys(STATUS) as Status[]).map((s) => (
            <option key={s} value={s}>
              {STATUS[s].label}
            </option>
          ))}
          <option value="all">All</option>
        </select>
        <Btn onClick={() => setAdd(true)}>
          <Plus className="size-4" />
          New appointment
        </Btn>
      </PageHead>
      <Panel>
        <ApptTable list={list} onOpen={setOpen} withDate />
      </Panel>
      {open && <ApptSheet id={open} onClose={() => setOpen(null)} />}
      {add && <NewAppt onClose={() => setAdd(false)} />}
    </>
  );
}

/* ─────────────────────────────── Clients ─────────────────────────────── */

export function AdminClients() {
  const { state } = useStore();
  return (
    <>
      <PageHead title="Clients" />
      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-ground">
              <tr>
                {[
                  "Business",
                  "Contact",
                  "Employees",
                  "Pay schedule",
                  "Last meeting",
                  "Next meeting",
                ].map((h) => (
                  <th key={h} className={th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {state.clients.map((c) => {
                const mine = state.appts.filter((a) => a.clientId === c.id).sort(byTime);
                const last = mine.filter((a) => a.status === "completed").pop();
                const next = mine.find(
                  (a) =>
                    a.date >= today() && (a.status === "confirmed" || a.status === "requested"),
                );
                return (
                  <tr key={c.id}>
                    <td className={cn(td, "font-semibold")}>
                      {c.business} {c.isNew && <Badge tone="warn">New</Badge>}
                    </td>
                    <td className={td}>
                      {c.contact}
                      <span className="block text-soft">{c.email}</span>
                    </td>
                    <td className={cn(td, "tabular")}>{c.employees || "Not given"}</td>
                    <td className={td}>{c.employees ? c.schedule : "Not given"}</td>
                    <td className={cn(td, "tabular whitespace-nowrap")}>
                      {last ? dayName(last.date) : "None yet"}
                    </td>
                    <td className={cn(td, "tabular whitespace-nowrap")}>
                      {next ? `${dayName(next.date)}, ${time(next.start)}` : "None booked"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

/* ────────────────────────── Services and team ────────────────────────── */

export function AdminTeam() {
  const { state, set } = useStore();
  const [hours, setHours] = useState<string | null>(null);
  const upd = (id: string, p: Partial<Service>) =>
    set((s) => ({ ...s, services: s.services.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
  const p = state.staff.find((x) => x.id === hours);
  return (
    <>
      <PageHead title="Services and team" />
      <Panel title="Services">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-ground">
              <tr>
                {["Service", "Length", ...state.staff.map((x) => x.name), "Bookable"].map((h) => (
                  <th key={h} className={th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {state.services.map((s) => (
                <tr key={s.id}>
                  <td className={td}>
                    <b className="block">{s.name}</b>
                    <span className="text-soft">{s.short}</span>
                  </td>
                  <td className={td}>
                    <select
                      aria-label={`${s.name} length`}
                      value={s.minutes}
                      onChange={(e) => upd(s.id, { minutes: +e.target.value })}
                      className={select}
                    >
                      {[15, 30, 45, 60, 90].map((n) => (
                        <option key={n} value={n}>
                          {n} min
                        </option>
                      ))}
                    </select>
                  </td>
                  {state.staff.map((x) => {
                    const on = x.services.includes(s.id);
                    return (
                      <td key={x.id} className={td}>
                        <input
                          type="checkbox"
                          aria-label={`${x.name} offers ${s.name}`}
                          checked={on}
                          className="size-5 accent-[#0f5f88]"
                          onChange={() =>
                            set((st) => ({
                              ...st,
                              staff: st.staff.map((y) =>
                                y.id === x.id
                                  ? {
                                      ...y,
                                      services: on
                                        ? y.services.filter((z) => z !== s.id)
                                        : [...y.services, s.id],
                                    }
                                  : y,
                              ),
                            }))
                          }
                        />
                      </td>
                    );
                  })}
                  <td className={td}>
                    <Toggle
                      on={s.active}
                      label={`${s.name} bookable`}
                      onChange={(active) => upd(s.id, { active })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <h2 className="wide mb-3 mt-8 text-xl font-bold">Team</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {state.staff.map((x) => {
          const on = x.hours.filter((h) => h.on);
          return (
            <div key={x.id} className="rounded-xl border bg-paper p-4 text-sm">
              <div className="flex items-center gap-3">
                <Avatar person={x} />
                <span>
                  <b className="block">{x.name}</b>
                  <span className="text-soft">{x.role}</span>
                </span>
              </div>
              <p className="tabular mt-4">
                {on.length} days a week, {on.reduce((n, h) => n + (h.end - h.start) / 60, 0)} hours
              </p>
              <Btn size="sm" variant="outline" className="mt-3" onClick={() => setHours(x.id)}>
                Edit hours
              </Btn>
            </div>
          );
        })}
      </div>
      {p && (
        <Sheet page title={`${p.name}'s hours`} onClose={() => setHours(null)}>
          <HoursEditor staffId={p.id} />
        </Sheet>
      )}
    </>
  );
}

/* ──────────────────────────── Booking rules ──────────────────────────── */

export function AdminSettings() {
  const { state, set } = useStore();
  const r = state.rules;
  const upd = (p: Partial<typeof r>) => set((s) => ({ ...s, rules: { ...s.rules, ...p } }));
  const row = (title: string, hint: string, control: ReactNode) => (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
      <div className="max-w-md">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-soft">{hint}</p>
      </div>
      {control}
    </div>
  );
  const pick = (
    label: string,
    value: number,
    opts: [number, string][],
    on: (n: number) => void,
  ) => (
    <select
      aria-label={label}
      className={select}
      value={value}
      onChange={(e) => on(+e.target.value)}
    >
      {opts.map(([v, t]) => (
        <option key={v} value={v}>
          {t}
        </option>
      ))}
    </select>
  );
  return (
    <>
      <PageHead title="Booking rules" />
      <div className="grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Panel>
          <div className="divide-y">
            {row(
              "Confirm bookings automatically",
              "Off means an accountant approves each request first.",
              <Toggle
                on={r.autoConfirm}
                label="Confirm bookings automatically"
                onChange={(autoConfirm) => upd({ autoConfirm })}
              />,
            )}
            {row(
              "Shortest notice",
              "How soon before a meeting someone can still book it.",
              pick(
                "Shortest notice",
                r.noticeHours,
                [
                  [0, "No limit"],
                  [2, "2 hours"],
                  [4, "4 hours"],
                  [24, "1 day"],
                  [48, "2 days"],
                ],
                (noticeHours) => upd({ noticeHours }),
              ),
            )}
            {row(
              "How far ahead",
              "The last day clients can see on the calendar.",
              pick(
                "How far ahead",
                r.daysAhead,
                [
                  [14, "2 weeks"],
                  [30, "30 days"],
                  [60, "60 days"],
                  [90, "90 days"],
                ],
                (daysAhead) => upd({ daysAhead }),
              ),
            )}
            {row(
              "Gap between meetings",
              "Time kept free before and after each appointment.",
              pick(
                "Gap between meetings",
                r.buffer,
                [
                  [0, "None"],
                  [10, "10 minutes"],
                  [15, "15 minutes"],
                  [30, "30 minutes"],
                ],
                (buffer) => upd({ buffer }),
              ),
            )}
            {row(
              "Changes and cancellations",
              "After this point clients are asked to call the office.",
              pick(
                "Changes and cancellations",
                r.cancelHours,
                [
                  [0, "Any time"],
                  [12, "12 hours before"],
                  [24, "24 hours before"],
                  [48, "48 hours before"],
                ],
                (cancelHours) => upd({ cancelHours }),
              ),
            )}
          </div>
        </Panel>
        <div className="rounded-xl bg-navy p-5 text-white">
          <h2 className="font-semibold">What clients see</h2>
          <p className="mt-3 text-lg leading-relaxed text-white/85">
            {r.autoConfirm
              ? "Your time is booked as soon as you choose it."
              : "Your accountant confirms each request."}{" "}
            You can book up to {r.daysAhead} days ahead
            {r.noticeHours ? `, at least ${r.noticeHours} hours before the meeting` : ""}.{" "}
            {r.cancelHours
              ? `Move or cancel up to ${r.cancelHours} hours before.`
              : "Move or cancel any time."}
          </p>
          <p className="mt-4 text-sm text-white/70">
            Changes apply to the client app and the website straight away.
          </p>
        </div>
      </div>
    </>
  );
}
