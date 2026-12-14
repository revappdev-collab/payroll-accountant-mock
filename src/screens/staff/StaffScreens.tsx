import { Link, Outlet } from "@tanstack/react-router";
import {
  CalendarDays,
  CalendarOff,
  ChevronDown,
  ChevronRight,
  Clock,
  Inbox,
  Mail,
  Phone,
  Trash2,
  UserRound,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";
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
import { AppFrame, Head, Screen, TabBar, TopBar } from "@/components/Phone";
import {
  addDays,
  ago,
  dayName,
  fmt,
  longDay,
  monday,
  nowMinutes,
  parse,
  time,
  today,
  workday,
} from "@/lib/dates";
import { byTime, isLive, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { MODES, OFFICE } from "@/mock/data";
import type { Appointment } from "@/mock/types";

export const StaffLayout = () => (
  <AppFrame>
    <Outlet />
  </AppFrame>
);

/** Demo control: see the app as any accountant, since "anyone available" can pick any of them. */
function SwitchButton({ light }: { light?: boolean }) {
  const { state, set, me } = useStore();
  return (
    <label
      className={cn(
        "relative flex h-10 items-center gap-2 rounded-lg pl-1 pr-3 text-sm font-semibold",
        light ? "border bg-paper" : "bg-white/10",
      )}
    >
      <Avatar person={me} className="size-8 rounded-md text-xs" />
      {me.name.split(" ")[0]}
      <ChevronDown className="size-4" />
      <select
        aria-label="Show the app as"
        value={me.id}
        onChange={(e) => set((s) => ({ ...s, viewAs: e.target.value }))}
        className="absolute inset-0 cursor-pointer opacity-0 text-base text-ink"
      >
        {state.staff.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
}

const useRequests = () => {
  const { state, me } = useStore();
  return state.appts
    .filter((a) => a.staffId === me.id && a.status === "requested" && a.date >= today())
    .sort(byTime);
};

const Tabs = () => {
  const n = useRequests().length;
  return (
    <TabBar
      tabs={[
        { to: "/staff", label: "Schedule", icon: CalendarDays, exact: true },
        { to: "/staff/requests", label: "Requests", icon: Inbox, badge: n || undefined },
        { to: "/staff/hours", label: "My hours", icon: Clock },
        { to: "/staff/profile", label: "Profile", icon: UserRound },
      ]}
    />
  );
};

export function StaffSchedule() {
  const { state, me, service, clientOf } = useStore();
  const [date, setDate] = useState(workday(today(), 0));
  const week = [0, 1, 2, 3, 4].map((i) => addDays(monday(date), i));
  const count = (d: string) =>
    state.appts.filter((a) => a.staffId === me.id && a.date === d && isLive(a)).length;
  const appts = state.appts
    .filter((a) => a.staffId === me.id && a.date === date && a.status !== "cancelled")
    .sort(byTime);
  const blocks = state.blocks.filter((b) => b.staffId === me.id && b.date === date);
  const items = [
    ...appts.map((a) => ({ at: a.start, a, b: null })),
    ...blocks.map((b) => ({ at: b.start, a: null, b })),
  ].sort((x, y) => x.at - y.at);
  const left = appts.filter(
    (a) =>
      (a.status === "confirmed" || a.status === "in_progress") &&
      (date > today() || a.start + a.minutes > nowMinutes()),
  ).length;

  return (
    <Screen footer={<Tabs />}>
      <div className="bg-navy px-5 pb-4 pt-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="wide text-2xl font-bold">{dayName(date)}</h1>
            <p className="text-white/75">
              {left ? `${left} ${left === 1 ? "meeting" : "meetings"} to go` : "No meetings left"}
            </p>
          </div>
          <SwitchButton />
        </div>
        <div className="mt-5 flex gap-1.5">
          {week.map((d) => {
            const on = d === date;
            return (
              <button
                key={d}
                aria-pressed={on}
                aria-label={`${longDay(d)}, ${count(d)} appointments`}
                onClick={() => setDate(d)}
                className={cn(
                  "flex-1 rounded-lg py-2 text-center",
                  on ? "bg-white text-ink" : "bg-white/8",
                )}
              >
                <span className={cn("block text-xs", on ? "text-soft" : "text-white/70")}>
                  {fmt(d, { weekday: "short" })}
                </span>
                <span className="tabular block text-lg font-bold">{parse(d).getDate()}</span>
                <span className="mx-auto mt-1 flex h-2.5 items-end justify-center gap-0.5">
                  {Array.from({ length: Math.min(5, count(d)) }, (_, i) => (
                    <i
                      key={i}
                      className={cn("w-1", on ? "bg-red" : "bg-cyan")}
                      style={{ height: 4 + i * 1.5 }}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex justify-between">
          <button
            onClick={() => setDate(addDays(monday(date), -7))}
            className="h-10 text-sm font-semibold text-white/75"
          >
            Previous week
          </button>
          <button
            onClick={() => setDate(addDays(monday(date), 7))}
            className="h-10 text-sm font-semibold text-white/75"
          >
            Next week
          </button>
        </div>
      </div>

      <ol className="space-y-2.5 p-4">
        {items.map(({ a, b }) =>
          a ? (
            <li key={a.id} className="flex gap-3">
              <span className="tabular w-16 shrink-0 pt-3.5 text-right text-sm font-semibold">
                {time(a.start)}
              </span>
              <Link
                to="/staff/$id"
                params={{ id: a.id }}
                className={cn(
                  "min-w-0 flex-1 rounded-xl border bg-paper p-3.5",
                  a.status === "in_progress" && "border-2 border-red",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <b className="truncate">{clientOf(a.clientId).business}</b>
                  <ModeIcon mode={a.mode} className="size-4 shrink-0 text-cyan-deep" />
                </span>
                <span className="block text-sm text-soft">
                  {service(a.serviceId).name}, {a.minutes} min
                </span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  <StatusBadge status={a.status} />
                  {clientOf(a.clientId).isNew && <Badge tone="warn">New client</Badge>}
                </span>
              </Link>
            </li>
          ) : (
            <li key={b!.id} className="flex gap-3">
              <span className="tabular w-16 shrink-0 pt-2.5 text-right text-sm font-semibold">
                {time(b!.start)}
              </span>
              <p className="flex-1 rounded-xl bg-fill px-3.5 py-2.5 text-sm text-soft">
                {b!.reason}, until {time(b!.end)}
              </p>
            </li>
          ),
        )}
        {!items.length && (
          <li className="rounded-xl bg-fill p-5 text-sm text-soft">
            {me.hours[parse(date).getDay()].on
              ? "Nothing booked this day."
              : "You're off this day."}
          </li>
        )}
      </ol>
    </Screen>
  );
}

export function StaffAppointment({ id }: { id: string }) {
  const { state, service, clientOf, setStatus, patch, reschedule } = useStore();
  const a = state.appts.find((x) => x.id === id);
  const [move, setMove] = useState(false);
  const [pick, setPick] = useState<{ date: string; start: number; staffId: string } | null>(null);
  if (!a)
    return (
      <Screen header={<TopBar title="Appointment" />}>
        <p className="p-6 text-soft">We can't find this appointment.</p>
      </Screen>
    );
  const c = clientOf(a.clientId);
  const sv = service(a.serviceId);
  const act = (s: Appointment["status"], msg: string) => {
    setStatus(a.id, s);
    toast.success(msg);
  };
  const open = a.status === "requested" || a.status === "confirmed";

  return (
    <Screen
      header={<TopBar title={a.id} />}
      footer={
        (open || a.status === "in_progress") && (
          <div className="grid gap-2 border-t bg-paper px-4 pb-6 pt-3">
            {a.status === "requested" && (
              <Btn
                full
                size="lg"
                onClick={() => act("confirmed", "Confirmed. The client has been told.")}
              >
                Confirm appointment
              </Btn>
            )}
            {a.status === "confirmed" && (
              <Btn full size="lg" onClick={() => act("in_progress", "Meeting started")}>
                {a.mode === "video" && <Video className="size-5" />}Start meeting
              </Btn>
            )}
            {a.status === "in_progress" && (
              <Btn full size="lg" onClick={() => act("completed", "Marked complete")}>
                Complete meeting
              </Btn>
            )}
          </div>
        )
      }
    >
      <div className="bg-navy p-5 text-white">
        <StatusBadge status={a.status} />
        <h2 className="wide mt-3 text-2xl font-bold leading-tight">{c.business}</h2>
        <p className="text-white/75">{sv.name}</p>
        <p className="tabular mt-3 font-semibold">
          {dayName(a.date)}, {time(a.start)} to {time(a.start + a.minutes)}
        </p>
      </div>
      <div className="space-y-6 p-4 text-sm">
        <div className="divide-y rounded-xl border bg-paper">
          <p className="flex justify-between p-3.5">
            <span className="text-soft">Contact</span>
            <b>{c.contact}</b>
          </p>
          <p className="flex justify-between p-3.5">
            <span className="text-soft">Meeting</span>
            <b>{MODES[a.mode].name}</b>
          </p>
          {c.employees > 0 && (
            <p className="flex justify-between p-3.5">
              <span className="text-soft">Payroll</span>
              <b>
                {c.employees} employees
                {c.schedule !== "Not given" && `, ${c.schedule.toLowerCase()}`}
              </b>
            </p>
          )}
          <div className="grid grid-cols-2 divide-x">
            <a
              href={`tel:${c.phone}`}
              className="flex h-12 items-center justify-center gap-2 font-semibold text-cyan-deep"
            >
              <Phone className="size-4" />
              Call
            </a>
            <a
              href={`mailto:${c.email}`}
              className="flex h-12 items-center justify-center gap-2 font-semibold text-cyan-deep"
            >
              <Mail className="size-4" />
              Email
            </a>
          </div>
        </div>
        {a.note && (
          <section>
            <h3 className="mb-1.5 text-base font-semibold">Note from client</h3>
            <p className="rounded-xl bg-cyan-tint p-3.5">{a.note}</p>
          </section>
        )}
        <section>
          <h3 className="mb-1.5 text-base font-semibold">Documents</h3>
          <ul className="divide-y rounded-xl border bg-paper">
            {sv.bring.map((b) => (
              <li key={b} className="flex items-center justify-between gap-3 p-3.5">
                <span>{b}</span>
                {a.ready.includes(b) ? <Badge tone="ok">Ready</Badge> : <Badge>Not yet</Badge>}
              </li>
            ))}
          </ul>
        </section>
        <Field label="Meeting summary">
          <textarea
            rows={4}
            value={a.staffNote}
            onChange={(e) => patch(a.id, { staffNote: e.target.value })}
            placeholder="The client sees this once the meeting is complete"
            className={cn(field, "h-auto py-2.5")}
          />
        </Field>
        {open && (
          <div className="grid grid-cols-2 gap-2">
            <Btn
              variant="outline"
              onClick={() => {
                setPick(null);
                setMove(true);
              }}
            >
              Move
            </Btn>
            {a.status === "requested" ? (
              <Btn variant="danger" onClick={() => act("cancelled", "Request declined")}>
                Decline
              </Btn>
            ) : (
              <Btn variant="danger" onClick={() => act("no_show", "Marked as no-show")}>
                No-show
              </Btn>
            )}
          </div>
        )}
      </div>
      {move && (
        <Sheet title="Pick a new time" onClose={() => setMove(false)}>
          <TimePicker
            serviceId={a.serviceId}
            staffId={a.staffId}
            value={pick}
            onPick={setPick}
            ignore={a.id}
          />
          <Btn
            full
            size="lg"
            className="mt-5"
            disabled={!pick}
            onClick={() => {
              reschedule(a.id, pick!.date, pick!.start, pick!.staffId);
              setMove(false);
              toast.success("Moved. The client has been told.");
            }}
          >
            {pick ? `Move to ${dayName(pick.date)}, ${time(pick.start)}` : "Pick a time"}
          </Btn>
        </Sheet>
      )}
    </Screen>
  );
}

export function StaffRequests() {
  const { state, set, me, service, clientOf, setStatus } = useStore();
  const list = useRequests();
  const notes = state.notices.filter((n) => n.to === "staff" && n.staffId === me.id).slice(0, 6);
  useEffect(() => {
    set((s) =>
      s.notices.some((n) => n.staffId === me.id && !n.read)
        ? { ...s, notices: s.notices.map((n) => (n.staffId === me.id ? { ...n, read: true } : n)) }
        : s,
    );
  }, [set, me.id]);
  return (
    <Screen header={<Head title="Requests" right={<SwitchButton light />} />} footer={<Tabs />}>
      <div className="space-y-7 p-4">
        <div className="space-y-2.5">
          {list.map((a) => (
            <div key={a.id} className="rounded-xl border bg-paper p-4">
              <Link
                to="/staff/$id"
                params={{ id: a.id }}
                className="flex items-start justify-between gap-2"
              >
                <span>
                  <b className="block">{clientOf(a.clientId).business}</b>
                  <span className="text-sm text-soft">
                    {service(a.serviceId).name}, {MODES[a.mode].name.toLowerCase()}
                  </span>
                </span>
                <ChevronRight className="size-5 text-soft" />
              </Link>
              <p className="tabular mt-2 font-semibold">
                {dayName(a.date)}, {time(a.start)}
              </p>
              {a.note && <p className="mt-1 text-sm text-soft">{a.note}</p>}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Btn
                  onClick={() => {
                    setStatus(a.id, "confirmed");
                    toast.success("Confirmed. The client has been told.");
                  }}
                >
                  Confirm
                </Btn>
                <Btn
                  variant="outline"
                  onClick={() => {
                    setStatus(a.id, "cancelled");
                    toast("Request declined");
                  }}
                >
                  Decline
                </Btn>
              </div>
            </div>
          ))}
          {!list.length && (
            <p className="rounded-xl bg-fill p-5 text-sm text-soft">
              You've answered every request.
            </p>
          )}
        </div>
        <section>
          <h2 className="mb-2 font-semibold">Recent activity</h2>
          <ul className="divide-y rounded-xl border bg-paper text-sm">
            {!notes.length && <li className="p-3.5 text-soft">Nothing new.</li>}
            {notes.map((n) => (
              <li key={n.id} className="p-3.5">
                <b className="block">{n.title}</b>
                <span className="text-soft">
                  {n.body} {ago(n.at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Screen>
  );
}

const TIMES = Array.from({ length: 31 }, (_, i) => 420 + i * 30);
export const TimeSelect = ({
  value,
  onChange,
  label,
  min = 0,
  max = 1440,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  min?: number;
  max?: number;
}) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(+e.target.value)}
    className="tabular h-10 min-w-0 flex-1 rounded-lg border bg-paper px-2 text-sm"
  >
    {TIMES.filter((t) => t === value || (t > min && t < max)).map((t) => (
      <option key={t} value={t}>
        {time(t)}
      </option>
    ))}
  </select>
);

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function HoursEditor({ staffId }: { staffId: string }) {
  const { person, set } = useStore();
  const p = person(staffId);
  const upd = (d: number, v: Partial<(typeof p.hours)[number]>) =>
    set((s) => ({
      ...s,
      staff: s.staff.map((x) =>
        x.id === staffId
          ? { ...x, hours: x.hours.map((h, i) => (i === d ? { ...h, ...v } : h)) }
          : x,
      ),
    }));
  return (
    <ul className="divide-y rounded-xl border bg-paper">
      {[1, 2, 3, 4, 5, 6, 0].map((d) => {
        const h = p.hours[d];
        return (
          <li key={d} className="p-3.5">
            <div className="flex items-center justify-between">
              <span className={cn("text-sm font-semibold", !h.on && "text-soft")}>{DAYS[d]}</span>
              <Toggle on={h.on} label={`Work on ${DAYS[d]}`} onChange={(on) => upd(d, { on })} />
            </div>
            {h.on && (
              <div className="mt-2.5 flex items-center gap-2 text-sm text-soft">
                <TimeSelect
                  label={`${DAYS[d]} start`}
                  value={h.start}
                  max={h.end}
                  onChange={(start) => upd(d, { start })}
                />
                to
                <TimeSelect
                  label={`${DAYS[d]} end`}
                  value={h.end}
                  min={h.start}
                  onChange={(end) => upd(d, { end })}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function StaffHours() {
  const { state, set, me } = useStore();
  const [add, setAdd] = useState(false);
  const [b, setB] = useState({ date: workday(today(), 1), start: 720, end: 780, reason: "" });
  const blocks = state.blocks
    .filter((x) => x.staffId === me.id && x.date >= today())
    .sort((x, y) => x.date.localeCompare(y.date) || x.start - y.start);
  const clash = state.appts.some(
    (a) =>
      a.staffId === me.id &&
      a.date === b.date &&
      isLive(a) &&
      a.start < b.end &&
      a.start + a.minutes > b.start,
  );
  return (
    <Screen
      header={
        <Head
          title="My hours"
          right={
            <Btn size="sm" variant="navy" onClick={() => setAdd(true)}>
              <CalendarOff className="size-4" />
              Block time
            </Btn>
          }
        />
      }
      footer={<Tabs />}
    >
      <div className="space-y-7 p-4">
        <section>
          <h2 className="mb-2 font-semibold">Blocked time</h2>
          <ul className="divide-y rounded-xl border bg-paper text-sm">
            {blocks.map((x) => (
              <li key={x.id} className="flex items-center gap-3 py-2 pl-3.5 pr-1.5">
                <span className="flex-1">
                  <b className="block">{x.reason}</b>
                  <span className="tabular text-soft">
                    {dayName(x.date)}, {time(x.start)} to {time(x.end)}
                  </span>
                </span>
                <button
                  aria-label={`Remove ${x.reason}`}
                  onClick={() =>
                    set((s) => ({ ...s, blocks: s.blocks.filter((y) => y.id !== x.id) }))
                  }
                  className="grid size-11 place-items-center text-soft"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
            {!blocks.length && <li className="p-3.5 text-soft">No blocked time.</li>}
          </ul>
        </section>
        <section>
          <h2 className="mb-2 font-semibold">Weekly hours</h2>
          <p className="mb-2.5 text-sm text-soft">Clients can only book inside these hours.</p>
          <HoursEditor staffId={me.id} />
        </section>
      </div>
      {add && (
        <Sheet title="Block time" onClose={() => setAdd(false)}>
          <div className="space-y-4">
            <Field label="Date">
              <input
                type="date"
                min={today()}
                value={b.date}
                onChange={(e) => e.target.value && setB({ ...b, date: e.target.value })}
                className={field}
              />
            </Field>
            <div>
              <p className="mb-1.5 text-sm font-semibold">Time</p>
              <div className="flex items-center gap-2 text-sm">
                <TimeSelect
                  label="From"
                  value={b.start}
                  max={b.end}
                  onChange={(start) => setB({ ...b, start })}
                />
                to
                <TimeSelect
                  label="Until"
                  value={b.end}
                  min={b.start}
                  onChange={(end) => setB({ ...b, end })}
                />
              </div>
            </div>
            <Field label="Reason">
              <input
                className={field}
                value={b.reason}
                placeholder="Lunch, training, time off"
                onChange={(e) => setB({ ...b, reason: e.target.value })}
              />
            </Field>
            {clash && (
              <p className="rounded-lg bg-warn-tint p-3 text-sm text-warn">
                You have an appointment then. It stays booked; move it if you need the time.
              </p>
            )}
            <Btn
              full
              size="lg"
              onClick={() => {
                set((s) => ({
                  ...s,
                  blocks: [
                    ...s.blocks,
                    {
                      ...b,
                      reason: b.reason.trim() || "Busy",
                      id: `b${Date.now()}`,
                      staffId: me.id,
                    },
                  ],
                }));
                setAdd(false);
                toast.success("Time blocked");
              }}
            >
              Block this time
            </Btn>
          </div>
        </Sheet>
      )}
    </Screen>
  );
}

export function StaffProfile() {
  const { me, service, state } = useStore();
  const done = state.appts.filter((a) => a.staffId === me.id && a.status === "completed").length;
  return (
    <Screen header={<Head title="Profile" right={<SwitchButton light />} />} footer={<Tabs />}>
      <div className="space-y-6 p-4 text-sm">
        <div className="flex items-center gap-4 rounded-xl border bg-paper p-4">
          <Avatar person={me} className="size-14 text-lg" />
          <div>
            <p className="wide text-lg font-bold">{me.name}</p>
            <p className="text-soft">{me.role}</p>
            <p className="tabular text-soft">{done} meetings completed</p>
          </div>
        </div>
        <section>
          <h2 className="mb-2 text-base font-semibold">Services I offer</h2>
          <ul className="divide-y rounded-xl border bg-paper">
            {me.services.map((id) => (
              <li key={id} className="flex justify-between p-3.5">
                <span>{service(id).name}</span>
                <span className="tabular text-soft">{service(id).minutes} min</span>
              </li>
            ))}
          </ul>
        </section>
        <div className="rounded-xl bg-navy p-5 text-white">
          <Logo className="w-44" />
          <p className="mt-4 text-white/75">Office line {OFFICE.phone}</p>
        </div>
        <a
          href="/"
          target="_top"
          className="flex h-11 items-center justify-center font-semibold text-soft"
        >
          Back to all apps
        </a>
      </div>
    </Screen>
  );
}
