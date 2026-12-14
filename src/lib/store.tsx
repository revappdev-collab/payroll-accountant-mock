import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  ME,
  seedAppointments,
  seedBlocks,
  seedClients,
  seedNotices,
  seedServices,
  seedStaff,
} from "@/mock/data";
import type {
  Appointment,
  Block,
  Client,
  Mode,
  Notice,
  Rules,
  Service,
  Staff,
  Status,
} from "@/mock/types";

import parts from "@/parts.json";

import { ZONE, dayName, nowMinutes, parse, time, today } from "./dates";

const KEY = "payroll1804-mock-v5";

export type State = {
  seededOn: string;
  services: Service[];
  staff: Staff[];
  clients: Client[];
  appts: Appointment[];
  blocks: Block[];
  notices: Notice[];
  rules: Rules;
  /** The accountant whose app is being shown. */
  viewAs: string;
  /** The client who is signed in. */
  clientId: string;
};

const fresh = (): State => {
  const t = today();
  return {
    seededOn: t,
    services: seedServices(),
    staff: seedStaff(),
    clients: seedClients(),
    appts: seedAppointments(t),
    blocks: seedBlocks(t),
    notices: seedNotices(Date.now()).map((n) =>
      n.to === "staff" ? { ...n, staffId: ME.staff } : { ...n, clientId: ME.client },
    ),
    rules: {
      noticeHours: 2,
      daysAhead: 30,
      buffer: 0,
      autoConfirm: !parts.staffSide,
      cancelHours: 24,
    },
    viewAs: ME.staff,
    clientId: ME.client,
  };
};

export const isLive = (a: Appointment) => a.status !== "cancelled" && a.status !== "no_show";
export const isUpcoming = (a: Appointment) =>
  a.status === "requested" || a.status === "confirmed" || a.status === "in_progress";
export const byTime = (a: Appointment, b: Appointment) =>
  a.date.localeCompare(b.date) || a.start - b.start;

export type Slot = { start: number; staffIds: string[] };

/**
 * Open start times for a day. Working hours, existing appointments, blocked time,
 * the buffer between meetings and the minimum notice all count.
 */
export function openSlots(
  s: State,
  q: { date: string; serviceId: string; staffId: string; ignore?: string },
): Slot[] {
  const service = s.services.find((x) => x.id === q.serviceId);
  if (!service) return [];
  const t = today();
  const daysOut = Math.round((parse(q.date).getTime() - parse(t).getTime()) / 864e5);
  if (daysOut < 0 || daysOut > s.rules.daysAhead) return [];
  // Minutes from midnight today to the earliest start allowed.
  const earliest = nowMinutes() + s.rules.noticeHours * 60 - daysOut * 1440;

  const out = new Map<number, string[]>();
  for (const p of s.staff) {
    if (q.staffId !== "any" && p.id !== q.staffId) continue;
    if (!p.services.includes(service.id)) continue;
    const h = p.hours[parse(q.date).getDay()];
    if (!h.on) continue;
    const busy = [
      ...s.appts
        .filter((a) => a.staffId === p.id && a.date === q.date && isLive(a) && a.id !== q.ignore)
        .map((a) => [a.start - s.rules.buffer, a.start + a.minutes + s.rules.buffer]),
      ...s.blocks
        .filter((b) => b.staffId === p.id && b.date === q.date)
        .map((b) => [b.start, b.end]),
    ];
    for (let m = h.start; m + service.minutes <= h.end; m += 30) {
      if (m < earliest) continue;
      if (busy.some(([from, to]) => m < to && m + service.minutes > from)) continue;
      out.set(m, [...(out.get(m) ?? []), p.id]);
    }
  }
  return [...out]
    .map(([start, staffIds]) => ({ start, staffIds }))
    .sort((a, b) => a.start - b.start);
}

export type BookInput = {
  serviceId: string;
  staffId: string;
  date: string;
  start: number;
  mode: Mode;
  note: string;
};

type Ctx = {
  state: State;
  set: (fn: (s: State) => State) => void;
  client: Client;
  me: Staff;
  service: (id: string) => Service;
  person: (id: string) => Staff;
  clientOf: (id: string) => Client;
  /** Returns the new appointment id, or null if someone just took that time. */
  book: (i: BookInput, clientId?: string, newClient?: Client) => string | null;
  reschedule: (id: string, date: string, start: number, staffId: string) => void;
  setStatus: (id: string, status: Status) => void;
  patch: (id: string, p: Partial<Appointment>) => void;
  /** Signs in by email. Returns false if no client uses it. */
  signIn: (email: string) => boolean;
  signUp: (c: Omit<Client, "id" | "schedule" | "isNew">) => void;
  reset: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

const note = (
  to: Notice["to"],
  title: string,
  body: string,
  apptId?: string,
  staffId?: string,
): Notice => ({
  id: `n${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
  to,
  title,
  body,
  at: Date.now(),
  read: false,
  apptId,
  staffId,
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State | null>(null);

  // Everything lives in the browser so the three surfaces share one set of data.
  useEffect(() => {
    let loaded: State | null = null;
    try {
      loaded = JSON.parse(localStorage.getItem(KEY) ?? "null") as State | null;
    } catch {
      loaded = null;
    }
    // Sample appointments are relative to "today", so start again on a new day.
    setState(loaded && loaded.seededOn === today() ? loaded : fresh());
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      try {
        setState(JSON.parse(e.newValue) as State);
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!state) return;
    try {
      const next = JSON.stringify(state);
      // Skip identical writes, otherwise two open tabs would echo each other.
      if (localStorage.getItem(KEY) !== next) localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
  }, [state]);

  const set = useCallback((fn: (s: State) => State) => setState((s) => (s ? fn(s) : s)), []);

  const value = useMemo<Ctx | null>(() => {
    if (!state) return null;
    const service = (id: string) => state.services.find((x) => x.id === id)!;
    const person = (id: string) => state.staff.find((x) => x.id === id)!;
    const clientOf = (id: string) => state.clients.find((x) => x.id === id)!;

    return {
      state,
      set,
      service,
      person,
      clientOf,
      client: clientOf(state.clientId),
      me: person(state.viewAs),
      book: (i, clientId = state.clientId, newClient) => {
        const slot = openSlots(state, i).find((x) => x.start === i.start);
        if (!slot) return null;
        const sv = service(i.serviceId);
        const who = person(slot.staffIds[0]);
        const id = `PA-${Math.max(2000, ...state.appts.map((a) => +a.id.slice(3))) + 1}`;
        const status: Status = state.rules.autoConfirm ? "confirmed" : "requested";
        const when = `${dayName(i.date)} at ${time(i.start)}`;
        const appt: Appointment = {
          id,
          clientId,
          serviceId: i.serviceId,
          staffId: who.id,
          date: i.date,
          start: i.start,
          minutes: sv.minutes,
          mode: i.mode,
          status,
          note: i.note,
          staffNote: "",
          ready: [],
        };
        set((s) => ({
          ...s,
          clients: newClient ? [...s.clients, newClient] : s.clients,
          appts: [...s.appts, appt],
          notices: [
            ...[
              {
                ...note(
                  "client",
                  status === "confirmed" ? "Appointment confirmed" : "Request sent",
                  `${sv.name}, ${when} with ${who.name}.`,
                  id,
                ),
                clientId,
              },
            ],
            note(
              "staff",
              `${status === "confirmed" ? "New booking" : "New request"}: ${(newClient ?? clientOf(clientId)).business}`,
              `${sv.name}, ${when}.`,
              id,
              who.id,
            ),
            ...s.notices,
          ],
        }));
        return id;
      },
      reschedule: (id, date, start, staffId) =>
        set((s) => {
          const a = s.appts.find((x) => x.id === id)!;
          return {
            ...s,
            appts: s.appts.map((x) => (x.id === id ? { ...x, date, start, staffId } : x)),
            notices: [
              {
                ...note(
                  "client",
                  "Appointment moved",
                  `New time: ${dayName(date)} at ${time(start)}.`,
                  id,
                ),
                clientId: a.clientId,
              },
              note(
                "staff",
                `Moved: ${clientOf(a.clientId).business}`,
                `Now ${dayName(date)} at ${time(start)}.`,
                id,
                staffId,
              ),
              ...s.notices,
            ],
          };
        }),
      setStatus: (id, status) =>
        set((s) => {
          const a = s.appts.find((x) => x.id === id);
          if (!a || a.status === status) return s;
          const when = `${dayName(a.date)} at ${time(a.start)}`;
          const add: Notice[] = [];
          if (status === "confirmed")
            add.push({
              ...note(
                "client",
                "Appointment confirmed",
                `${service(a.serviceId).name}, ${when}.`,
                id,
              ),
              clientId: a.clientId,
            });
          if (status === "cancelled") {
            add.push({
              ...note(
                "client",
                "Appointment cancelled",
                `${service(a.serviceId).name}, ${when}.`,
                id,
              ),
              clientId: a.clientId,
            });
            add.push(
              note(
                "staff",
                `Cancelled: ${clientOf(a.clientId).business}`,
                `${when} is open again.`,
                id,
                a.staffId,
              ),
            );
          }
          return {
            ...s,
            appts: s.appts.map((x) => (x.id === id ? { ...x, status } : x)),
            notices: [...add, ...s.notices],
          };
        }),
      patch: (id, p) =>
        set((s) => ({ ...s, appts: s.appts.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      signIn: (email) => {
        const c = state.clients.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
        if (c) set((s) => ({ ...s, clientId: c.id }));
        return !!c;
      },
      signUp: (c) => {
        const id = `c${Date.now()}`;
        set((s) => ({
          ...s,
          clients: [...s.clients, { ...c, id, schedule: "Not given", isNew: true }],
          clientId: id,
          notices: [
            {
              ...note("client", "Welcome", "Book your first appointment whenever you're ready."),
              clientId: id,
            },
            ...s.notices,
          ],
        }));
      },
      reset: () => setState(fresh()),
    };
  }, [state, set]);

  if (!value)
    // Plain navy, so it runs straight into the splash screen.
    return <div className="min-h-dvh bg-navy" />;
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const c = useContext(StoreContext);
  if (!c) throw new Error("useStore must be used inside <AppProvider>");
  return c;
}

/** Saves a calendar file for one appointment. */
export function downloadIcs(a: Appointment, title: string, place: string) {
  const at = (m: number) =>
    `${a.date.replace(/-/g, "")}T${String(Math.floor(m / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}00`;
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Payroll Accountant 1804//Mockup//EN",
    "BEGIN:VEVENT",
    `UID:${a.id}@mockup`,
    `DTSTAMP:${at(a.start)}`,
    `DTSTART;TZID=${ZONE}:${at(a.start)}`,
    `DTEND;TZID=${ZONE}:${at(a.start + a.minutes)}`,
    `SUMMARY:${title}`,
    `LOCATION:${place}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${a.id}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
