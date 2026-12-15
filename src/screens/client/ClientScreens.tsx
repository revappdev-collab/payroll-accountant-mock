import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronRight,
  Home,
  ListChecks,
  MessageCircle,
  Clock,
  MapPin,
  Phone,
  UserRound,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BookingFlow, ModeIcon, ServiceRow, TimePicker } from "@/components/Booking";
import { Avatar, Btn, Logo, Sheet, StatusBadge, Toggle } from "@/components/kit";
import { AppFrame, Head, Screen, TabBar, TopBar } from "@/components/Phone";
import { ago, dayName, fmt, longDay, nowMinutes, parse, time, today } from "@/lib/dates";
import { byTime, downloadIcs, isUpcoming, useStore } from "@/lib/store";
import { asset, cn } from "@/lib/utils";
import { MODES, OFFICE } from "@/mock/data";
import type { Appointment } from "@/mock/types";

import { useChats } from "./ChatScreens";

export const ClientLayout = () => (
  <AppFrame>
    <Outlet />
  </AppFrame>
);

export function Tabs() {
  const { unread } = useChats();
  return (
    <TabBar
      tabs={[
        { to: "/client", label: "Home", icon: Home, exact: true },
        { to: "/client/appointments", label: "Appointments", icon: CalendarDays },
        { to: "/client/chat", label: "Chat", icon: MessageCircle, badge: unread },
        { to: "/client/services", label: "Services", icon: ListChecks },
        { to: "/client/account", label: "Account", icon: UserRound },
      ]}
    />
  );
}

const useMine = () => {
  const { state, client } = useStore();
  const mine = state.appts.filter((a) => a.clientId === client.id).sort(byTime);
  return {
    upcoming: mine.filter((a) => isUpcoming(a) && a.date >= today()),
    past: mine.filter((a) => !isUpcoming(a) || a.date < today()).reverse(),
  };
};

const DateTile = ({ date, dark }: { date: string; dark?: boolean }) => (
  <span
    className={cn(
      "grid w-14 shrink-0 place-items-center rounded-lg py-2 leading-none",
      dark ? "bg-white/12" : "bg-fill",
    )}
  >
    <span className={cn("text-xs font-semibold", dark ? "text-cyan" : "text-cyan-deep")}>
      {fmt(date, { month: "short" })}
    </span>
    <span className="tabular mt-1 text-2xl font-bold">{parse(date).getDate()}</span>
  </span>
);

const ApptRow = ({ a }: { a: Appointment }) => {
  const { service, person } = useStore();
  return (
    <Link
      to="/client/appointments/$id"
      params={{ id: a.id }}
      className="flex items-center gap-3 rounded-xl border bg-paper p-3.5"
    >
      <DateTile date={a.date} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{service(a.serviceId).name}</span>
        <span className="tabular block truncate text-sm text-soft">
          {time(a.start)} with {person(a.staffId).name}
        </span>
        <span className="mt-1.5 block">
          <StatusBadge status={a.status} />
        </span>
      </span>
      <ChevronRight className="size-5 text-soft" />
    </Link>
  );
};

export function ClientHome() {
  const { state, client, service, person } = useStore();
  const { upcoming, past } = useMine();
  const navigate = useNavigate();
  const next = upcoming[0];
  const unread = state.notices.some((n) => n.clientId === client.id && !n.read);
  const again = past.find((a) => a.status === "completed");
  const sv = next && service(next.serviceId);

  return (
    <Screen footer={<Tabs />}>
      <div className="bg-navy px-5 pb-6 pt-4 text-white">
        <div className="flex items-center justify-between">
          <Logo className="-ml-1 w-36" />
          <Link
            to="/client/notifications"
            aria-label={unread ? "Notifications, new" : "Notifications"}
            className="relative grid size-11 place-items-center rounded-lg bg-white/10"
          >
            <Bell className="size-5" />
            {unread && (
              <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full border-2 border-navy bg-red" />
            )}
          </Link>
        </div>
        <h1 className="wide mt-6 text-[26px] font-bold leading-tight">
          Hello, {client.contact.split(" ")[0]}
        </h1>
        <p className="text-white/75">{client.business}</p>

        {next && sv ? (
          <Link
            to="/client/appointments/$id"
            params={{ id: next.id }}
            className="mt-5 block rounded-xl bg-navy-2 p-4"
          >
            <div className="flex gap-3.5">
              <DateTile date={next.date} dark />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-white/75">Your next appointment</p>
                <p className="font-semibold leading-snug">{sv.name}</p>
                <p className="tabular text-sm text-white/75">
                  {dayName(next.date)} at {time(next.start)}
                </p>
              </div>
            </div>
            <div className="mt-3.5 flex items-center justify-between border-t border-white/15 pt-3 text-sm">
              <span className="flex items-center gap-2">
                <ModeIcon mode={next.mode} className="size-4 text-cyan" />{" "}
                {person(next.staffId).name}
              </span>
              <span className="tabular font-semibold text-cyan">
                {next.ready.length} of {sv.bring.length} ready
              </span>
            </div>
          </Link>
        ) : (
          <p className="mt-5 rounded-xl bg-navy-2 p-4 text-white/80">
            Nothing booked yet. Pick a time that suits you.
          </p>
        )}
        <Btn size="lg" full className="mt-3" onClick={() => navigate({ to: "/client/book" })}>
          <CalendarPlus className="size-5" /> Book an appointment
        </Btn>
      </div>

      <div className="space-y-7 px-5 py-6">
        {again && (
          <section>
            <h2 className="wide mb-2.5 text-lg font-bold">Book again</h2>
            <Link
              to="/client/book"
              search={{ service: again.serviceId }}
              className="flex items-center gap-3 rounded-xl border bg-paper p-3.5"
            >
              <Avatar person={person(again.staffId)} />
              <span className="min-w-0 flex-1 text-sm">
                <b className="block">{service(again.serviceId).name}</b>
                <span className="text-soft">
                  Last time {fmt(again.date, { month: "short", day: "numeric" })} with{" "}
                  {person(again.staffId).name}
                </span>
              </span>
              <ChevronRight className="size-5 text-soft" />
            </Link>
          </section>
        )}
        <section>
          <div className="mb-2.5 flex items-baseline justify-between">
            <h2 className="wide text-lg font-bold">What do you need help with?</h2>
          </div>
          <div className="space-y-2.5">
            {state.services
              .filter((s) => s.active)
              .slice(0, 3)
              .map((s) => (
                <ServiceRow
                  key={s.id}
                  s={s}
                  onClick={() => navigate({ to: "/client/services/$id", params: { id: s.id } })}
                />
              ))}
          </div>
          <Link
            to="/client/services"
            className="mt-3 inline-flex h-11 items-center text-sm font-semibold text-cyan-deep"
          >
            See all services
          </Link>
        </section>
      </div>
    </Screen>
  );
}

export function ClientBook({ service }: { service?: string }) {
  const navigate = useNavigate();
  return (
    <Screen className="flex flex-col">
      <BookingFlow
        serviceId={service}
        onExit={() => navigate({ to: "/client" })}
        onDone={(id) => navigate({ to: "/client/appointments/$id", params: { id }, replace: true })}
      />
    </Screen>
  );
}

export function ClientAppointments() {
  const { upcoming, past } = useMine();
  const navigate = useNavigate();
  return (
    <Screen
      header={
        <Head
          title="Appointments"
          right={
            <Btn size="sm" onClick={() => navigate({ to: "/client/book" })}>
              Book
            </Btn>
          }
        />
      }
      footer={<Tabs />}
    >
      <div className="space-y-7 p-4">
        <section>
          <h2 className="mb-2.5 font-semibold">Upcoming</h2>
          <div className="space-y-2.5">
            {upcoming.map((a) => (
              <ApptRow key={a.id} a={a} />
            ))}
            {!upcoming.length && (
              <p className="rounded-xl bg-fill p-4 text-sm text-soft">
                Nothing coming up. Tap Book to choose a time.
              </p>
            )}
          </div>
        </section>
        {past.length > 0 && (
          <section>
            <h2 className="mb-2.5 font-semibold">Past</h2>
            <div className="space-y-2.5">
              {past.map((a) => (
                <ApptRow key={a.id} a={a} />
              ))}
            </div>
          </section>
        )}
      </div>
    </Screen>
  );
}

export function ClientAppointment({ id }: { id: string }) {
  const { state, service, person, patch, reschedule, setStatus } = useStore();
  const navigate = useNavigate();
  const a = state.appts.find((x) => x.id === id);
  const [sheet, setSheet] = useState<"move" | "cancel" | null>(null);
  const [pick, setPick] = useState<{ date: string; start: number; staffId: string } | null>(null);
  if (!a)
    return (
      <Screen header={<TopBar title="Appointment" />}>
        <p className="p-6 text-soft">We can't find this appointment. It may have been removed.</p>
      </Screen>
    );

  const sv = service(a.serviceId);
  const p = person(a.staffId);
  const hoursLeft =
    (parse(a.date).getTime() - parse(today()).getTime()) / 36e5 + (a.start - nowMinutes()) / 60;
  const open = (a.status === "requested" || a.status === "confirmed") && hoursLeft > 0;
  // A request nobody has confirmed yet can always be withdrawn.
  const canChange = open && (a.status === "requested" || hoursLeft >= state.rules.cancelHours);

  return (
    <Screen
      header={<TopBar title={a.id} />}
      footer={
        open &&
        a.mode === "video" &&
        a.status === "confirmed" && (
          <div className="border-t bg-paper px-4 pb-6 pt-3">
            <Btn
              full
              size="lg"
              onClick={() => toast("The video call opens here in the finished app.")}
            >
              <Video className="size-5" /> Join video call
            </Btn>
          </div>
        )
      }
    >
      <div className="bg-navy p-5 text-white">
        <StatusBadge status={a.status} />
        <h2 className="wide mt-3 text-2xl font-bold leading-tight">{sv.name}</h2>
        <p className="mt-3 text-lg font-semibold">{longDay(a.date)}</p>
        <p className="tabular text-white/75">
          {time(a.start)} to {time(a.start + a.minutes)}
        </p>
      </div>
      <div className="space-y-6 p-4">
        <div className="divide-y rounded-xl border bg-paper text-sm">
          <div className="flex items-center gap-3 p-3.5">
            <Avatar person={p} />
            <span className="min-w-0 flex-1">
              <b className="block">{p.name}</b>
              <span className="text-soft">{p.role}</span>
            </span>
            <Link
              to="/client/chat/$id"
              params={{ id: p.id }}
              className="flex h-10 items-center gap-1.5 rounded-lg bg-cyan-tint px-3 font-semibold text-cyan-deep"
            >
              <MessageCircle className="size-4" /> Message
            </Link>
          </div>
          <div className="flex items-center gap-3 p-3.5">
            <span className="grid size-10 place-items-center rounded-lg bg-cyan-tint text-cyan-deep">
              <ModeIcon mode={a.mode} className="size-5" />
            </span>
            <span>
              <b className="block">{MODES[a.mode].name}</b>
              <span className="text-soft">
                {a.mode === "office" ? OFFICE.address : MODES[a.mode].hint}
              </span>
            </span>
          </div>
          {a.note && (
            <p className="p-3.5">
              <span className="block text-soft">Your note</span>
              {a.note}
            </p>
          )}
          {a.status === "completed" && a.staffNote && (
            <p className="p-3.5">
              <span className="block text-soft">Summary from {p.name.split(" ")[0]}</span>
              {a.staffNote}
            </p>
          )}
        </div>

        {open && (
          <section>
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="font-semibold">Have these ready</h3>
              <span className="tabular text-sm text-soft">
                {a.ready.length} of {sv.bring.length}
              </span>
            </div>
            <ul className="divide-y rounded-xl border bg-paper">
              {sv.bring.map((b) => {
                const on = a.ready.includes(b);
                return (
                  <li key={b}>
                    <button
                      role="checkbox"
                      aria-checked={on}
                      onClick={() =>
                        patch(a.id, {
                          ready: on ? a.ready.filter((x) => x !== b) : [...a.ready, b],
                        })
                      }
                      className="flex min-h-12 w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm"
                    >
                      <span
                        className={cn(
                          "grid size-6 shrink-0 place-items-center rounded-md border-2",
                          on ? "border-cyan-deep bg-cyan-deep text-white" : "border-ink/30",
                        )}
                      >
                        {on && <Check className="size-4" strokeWidth={3} />}
                      </span>
                      <span className={cn(on && "text-soft line-through")}>{b}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {open && (
          <div className="grid gap-2">
            <Btn
              full
              variant="outline"
              onClick={() =>
                downloadIcs(
                  a,
                  `${sv.name} with ${p.name}`,
                  a.mode === "office" ? OFFICE.address : MODES[a.mode].name,
                )
              }
            >
              <CalendarPlus className="size-4" /> Add to calendar
            </Btn>
            {canChange ? (
              <div className="grid grid-cols-2 gap-2">
                <Btn
                  variant="outline"
                  onClick={() => {
                    setPick(null);
                    setSheet("move");
                  }}
                >
                  Move
                </Btn>
                <Btn variant="danger" onClick={() => setSheet("cancel")}>
                  Cancel
                </Btn>
              </div>
            ) : (
              <p className="rounded-xl bg-fill p-3.5 text-sm text-soft">
                This is less than {state.rules.cancelHours} hours away. To change it, call us at{" "}
                {OFFICE.phone}.
              </p>
            )}
          </div>
        )}
        {!open && a.status !== "in_progress" && (
          <Btn
            full
            size="lg"
            onClick={() => navigate({ to: "/client/book", search: { service: a.serviceId } })}
          >
            Book again
          </Btn>
        )}
      </div>

      {sheet === "move" && (
        <Sheet title="Pick a new time" onClose={() => setSheet(null)}>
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
              setSheet(null);
              toast.success("Appointment moved");
            }}
          >
            {pick ? `Move to ${dayName(pick.date)}, ${time(pick.start)}` : "Pick a time"}
          </Btn>
        </Sheet>
      )}
      {sheet === "cancel" && (
        <Sheet title="Cancel this appointment?" onClose={() => setSheet(null)}>
          <p className="text-sm text-soft">
            {sv.name}, {dayName(a.date)} at {time(a.start)}. The time opens up for someone else.
          </p>
          <div className="mt-5 grid gap-2">
            <Btn
              full
              size="lg"
              onClick={() => {
                setStatus(a.id, "cancelled");
                setSheet(null);
                toast.success("Appointment cancelled");
              }}
            >
              Cancel appointment
            </Btn>
            <Btn full size="lg" variant="outline" onClick={() => setSheet(null)}>
              Keep it
            </Btn>
          </div>
        </Sheet>
      )}
    </Screen>
  );
}

export function ClientServices() {
  const { state } = useStore();
  const navigate = useNavigate();
  return (
    <Screen header={<Head title="Services" />} footer={<Tabs />}>
      <div className="space-y-2.5 p-4">
        {state.services
          .filter((s) => s.active)
          .map((s) => (
            <ServiceRow
              key={s.id}
              s={s}
              onClick={() => navigate({ to: "/client/services/$id", params: { id: s.id } })}
            />
          ))}
      </div>
    </Screen>
  );
}

export function ClientService({ id }: { id: string }) {
  const { state } = useStore();
  const navigate = useNavigate();
  const s = state.services.find((x) => x.id === id);
  if (!s)
    return (
      <Screen header={<TopBar title="Service" />}>
        <p className="p-6 text-soft">This service isn't available.</p>
      </Screen>
    );
  const people = state.staff.filter((p) => p.services.includes(s.id));
  return (
    <Screen
      header={<TopBar title="Service" />}
      footer={
        <div className="border-t bg-paper px-4 pb-6 pt-3">
          <Btn
            full
            size="lg"
            disabled={!s.active}
            onClick={() => navigate({ to: "/client/book", search: { service: s.id } })}
          >
            {s.active ? "Choose a time" : "Not available right now"}
          </Btn>
        </div>
      }
    >
      <div className="space-y-6 p-5">
        <div>
          {s.image && (
            <img src={asset(s.image)} alt="" className="mb-5 h-48 w-full rounded-xl object-cover" />
          )}
          <h2 className="wide text-2xl font-bold leading-tight">{s.name}</h2>
          <p className="mt-2 leading-relaxed text-soft">{s.about}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <span className="tabular">{s.minutes} minutes</span>
            {s.modes.map((m) => (
              <span key={m} className="flex items-center gap-1.5">
                <ModeIcon mode={m} className="size-4 text-cyan-deep" />
                {MODES[m].name}
              </span>
            ))}
          </div>
        </div>
        <section>
          <h3 className="mb-2 font-semibold">Have these ready</h3>
          <ul className="space-y-1.5 text-sm">
            {s.bring.map((b) => (
              <li key={b} className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 bg-red" />
                {b}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="mb-2 font-semibold">Who you can meet</h3>
          <div className="divide-y rounded-xl border bg-paper">
            {people.map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-3.5 text-sm">
                <Avatar person={p} />
                <span>
                  <b className="block">{p.name}</b>
                  <span className="text-soft">{p.role}</span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Screen>
  );
}

export function ClientNotifications() {
  const { state, set, client } = useStore();
  const list = state.notices.filter((n) => n.clientId === client.id);
  useEffect(() => {
    const t = setTimeout(
      () =>
        set((s) => ({
          ...s,
          notices: s.notices.map((n) => (n.clientId === client.id ? { ...n, read: true } : n)),
        })),
      1200,
    );
    return () => clearTimeout(t);
  }, [set, client.id]);
  return (
    <Screen header={<TopBar title="Notifications" />}>
      <ul className="divide-y bg-paper">
        {list.map((n) => (
          <li key={n.id} className="flex gap-3 px-5 py-4 text-sm">
            <span
              className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-line" : "bg-red")}
            />
            <div>
              <p className="font-semibold">{n.title}</p>
              <p className="text-soft">{n.body}</p>
              <p className="mt-1 text-xs text-soft">{ago(n.at)}</p>
            </div>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

export function ClientAccount() {
  const { client, reset } = useStore();
  const navigate = useNavigate();
  const [pref, setPref] = useState({ "Email reminders": true, "Text reminders": true });
  return (
    <Screen header={<Head title="Account" />} footer={<Tabs />}>
      <div className="space-y-7 p-4 text-sm">
        <section className="rounded-xl border bg-paper p-4">
          <p className="wide text-lg font-bold">{client.business}</p>
          <p className="text-soft">{client.contact}</p>
          <dl className="mt-3 space-y-1.5 border-t pt-3">
            {[
              ["Email", client.email],
              ["Phone", client.phone],
              ["Employees", client.employees],
              ["Pay schedule", client.schedule],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-soft">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="mb-2 text-base font-semibold">Reminders</h2>
          <div className="divide-y rounded-xl border bg-paper">
            {Object.entries(pref).map(([k, v]) => (
              <div key={k} className="flex h-13 items-center justify-between px-4 py-3.5">
                <span>{k}</span>
                <Toggle on={v} label={k} onChange={(x) => setPref({ ...pref, [k]: x })} />
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-2 text-base font-semibold">About us</h2>
          <div className="rounded-xl bg-navy p-5 text-white">
            <Logo className="w-44" />
            <p className="mt-4 leading-relaxed text-white/80">
              Payroll and HR support for small businesses with {OFFICE.maxEmployees} employees or
              less. We get to know your business and guide you personally.
            </p>
          </div>
        </section>
        <section>
          <h2 className="mb-2 text-base font-semibold">Contact us</h2>
          <div className="divide-y rounded-xl border bg-paper">
            <a href={`tel:${OFFICE.phone}`} className="flex items-center gap-3 p-4">
              <Phone className="size-5 text-cyan-deep" />
              {OFFICE.phone}
            </a>
            <p className="flex items-center gap-3 p-4">
              <MapPin className="size-5 shrink-0 text-cyan-deep" />
              {OFFICE.address}
            </p>
            <p className="flex items-center gap-3 p-4">
              <Clock className="size-5 shrink-0 text-cyan-deep" />
              {OFFICE.hours}
            </p>
          </div>
        </section>
        <Btn full size="lg" variant="outline" onClick={() => navigate({ to: "/client/sign-in" })}>
          Sign out
        </Btn>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => navigate({ to: "/client/welcome" })}
            className="h-11 font-semibold text-soft"
          >
            Replay intro
          </button>
          <button
            onClick={() => {
              reset();
              toast.success("Sample data restored");
            }}
            className="h-11 font-semibold text-soft"
          >
            Reset sample data
          </button>
        </div>
      </div>
    </Screen>
  );
}
