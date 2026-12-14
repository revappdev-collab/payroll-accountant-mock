import {
  Building2,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Phone,
  Video,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Avatar, Btn, Field, Progress, field } from "@/components/kit";
import { addDays, dayName, fmt, longDay, monday, parse, time, today } from "@/lib/dates";
import { downloadIcs, openSlots, useStore, type Slot } from "@/lib/store";
import { asset, cn } from "@/lib/utils";
import { MODES, OFFICE } from "@/mock/data";
import type { Client, Mode, Service } from "@/mock/types";

export const ModeIcon = ({ mode, className }: { mode: Mode; className?: string }) => {
  const I = { video: Video, phone: Phone, office: Building2 }[mode];
  return <I className={className} />;
};

/* ───────────────────────── Day + time picker ───────────────────────── */

type Pick = { date: string; start: number; staffId: string };

/** Each weekday is a bar; the taller it is, the more times are open. */
export function TimePicker({
  serviceId,
  staffId,
  value,
  onPick,
  ignore,
}: {
  serviceId: string;
  staffId: string;
  value: Pick | null;
  onPick: (p: Pick | null) => void;
  ignore?: string;
}) {
  const { state, person } = useStore();
  const slotsOn = (date: string) => openSlots(state, { date, serviceId, staffId, ignore });

  const next = useMemo(() => {
    for (let i = 0; i <= state.rules.daysAhead; i++) {
      const date = addDays(today(), i);
      const s = openSlots(state, { date, serviceId, staffId, ignore })[0];
      if (s) return { date, slot: s };
    }
    return null;
  }, [state, serviceId, staffId, ignore]);

  const [date, setDate] = useState(value?.date ?? next?.date ?? today());
  const [from, setFrom] = useState(monday(value?.date ?? next?.date ?? today()));
  const days = [0, 1, 2, 3, 4].map((i) => {
    const d = addDays(from, i);
    return { d, slots: slotsOn(d) };
  });
  // Saturdays and Sundays only appear once someone works them.
  for (const i of [5, 6]) {
    const d = addDays(from, i);
    const slots = slotsOn(d);
    if (slots.length) days.push({ d, slots });
  }
  const max = Math.max(8, ...days.map((x) => x.slots.length));
  const slots = slotsOn(date);
  const lastDay = addDays(today(), state.rules.daysAhead);

  const move = (n: number) => {
    const f = addDays(from, n * 7);
    setFrom(f);
    const first = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(f, i)).find((d) => slotsOn(d).length);
    setDate(first ?? f);
    onPick(null);
  };
  const choose = (s: Slot, d = date) => onPick({ date: d, start: s.start, staffId: s.staffIds[0] });

  if (!next)
    return (
      <p className="rounded-lg bg-fill p-4 text-sm text-soft">
        No open times in the next {state.rules.daysAhead} days. Try another accountant.
      </p>
    );

  const groups = [
    { name: "Morning", list: slots.filter((s) => s.start < 720) },
    { name: "Afternoon", list: slots.filter((s) => s.start >= 720) },
  ].filter((g) => g.list.length);

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setFrom(monday(next.date));
          setDate(next.date);
          choose(next.slot, next.date);
        }}
        className="mb-4 flex w-full items-center justify-between gap-3 rounded-lg border border-cyan-deep/30 bg-cyan-tint px-3.5 py-3 text-left text-sm"
      >
        <span>
          <span className="block text-soft">Next opening</span>
          <b>
            {dayName(next.date)}, {time(next.slot.start)}
          </b>
        </span>
        <span className="font-semibold text-cyan-deep">Use this time</span>
      </button>

      <div className="rounded-xl border bg-paper p-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Previous week"
            disabled={from <= monday(today())}
            onClick={() => move(-1)}
            className="grid size-10 place-items-center rounded-lg hover:bg-fill disabled:opacity-30"
          >
            <ChevronLeft className="size-5" />
          </button>
          <p className="text-sm font-semibold">
            {fmt(from, { month: "short", day: "numeric" })} to{" "}
            {fmt(addDays(from, days.length > 5 ? 6 : 4), { month: "short", day: "numeric" })}
          </p>
          <button
            type="button"
            aria-label="Next week"
            disabled={addDays(from, 7) > lastDay}
            onClick={() => move(1)}
            className="grid size-10 place-items-center rounded-lg hover:bg-fill disabled:opacity-30"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
        <div className="mt-1 flex gap-1.5" role="group" aria-label="Day">
          {days.map(({ d, slots: s }) => {
            const on = d === date;
            const n = s.length;
            return (
              <button
                type="button"
                key={d}
                disabled={!n}
                aria-pressed={on}
                aria-label={`${longDay(d)}, ${n ? `${n} open times` : "no open times"}`}
                onClick={() => {
                  setDate(d);
                  onPick(null);
                }}
                className="group min-w-0 flex-1 rounded-lg pb-1.5"
              >
                <span className="flex h-24 items-end justify-center">
                  <span
                    className="bar block w-full max-w-11"
                    style={{
                      height: n ? 22 + (n / max) * 70 : 12,
                      ["--bar-a" as string]: on ? "#962934" : n ? "#1f7ea6" : "#cbd6e2",
                      ["--bar-b" as string]: on ? "#e5262a" : n ? "#31c1eb" : "#dde5ee",
                    }}
                  />
                </span>
                <span className={cn("mt-2 block text-xs", on ? "font-bold" : "text-soft")}>
                  {fmt(d, { weekday: "short" })}
                </span>
                <span className={cn("tabular block text-base font-bold", !n && "text-soft/60")}>
                  {parse(d).getDate()}
                </span>
                <span className="tabular block text-[11px] text-soft">
                  {n ? `${n} open` : "None"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        <p className="text-sm text-soft">All times are Eastern.</p>
        {groups.map((g) => (
          <div key={g.name}>
            <p className="mb-2 text-sm font-semibold">{g.name}</p>
            <div className="grid grid-cols-3 gap-2">
              {g.list.map((s) => {
                const on = value?.date === date && value.start === s.start;
                return (
                  <button
                    type="button"
                    key={s.start}
                    aria-pressed={on}
                    onClick={() => choose(s)}
                    className={cn(
                      "tabular h-11 rounded-lg border text-sm font-semibold",
                      on ? "border-red bg-red text-white" : "bg-paper hover:border-cyan-deep",
                    )}
                  >
                    {time(s.start)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {!slots.length && (
          <p className="text-sm text-soft">Nothing open this day. Pick a taller bar.</p>
        )}
        {value && staffId === "any" && (
          <p className="text-sm text-soft">You'll meet with {person(value.staffId).name}.</p>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── Booking flow ───────────────────────────── */

const STEPS = ["Choose a service", "Pick a time", "Add details", "Check and book"];

export const ServiceRow = ({
  s,
  on,
  onClick,
}: {
  s: Service;
  on?: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={on}
    className={cn(
      "flex w-full items-center gap-3 rounded-xl border bg-paper p-4 text-left transition-colors hover:border-cyan-deep",
      on && "border-cyan-deep bg-cyan-tint",
    )}
  >
    {s.image && (
      <img src={asset(s.image)} alt="" className="-my-1 size-14 shrink-0 rounded-lg object-cover" />
    )}
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">{s.name}</span>
      <span className="block text-sm text-soft">{s.short}</span>
    </span>
    <span className="tabular shrink-0 text-sm text-soft">{s.minutes} min</span>
    <ChevronRight className="size-4 shrink-0 text-soft" />
  </button>
);

/**
 * The whole booking journey. Used inside the client app and, with `guest`,
 * on the public /book page, where visitors also give their contact details.
 */
export function BookingFlow({
  serviceId: initial,
  guest,
  onDone,
  onExit,
}: {
  serviceId?: string;
  guest?: boolean;
  onDone?: (id: string) => void;
  onExit?: () => void;
}) {
  const { state, service, person, book, client } = useStore();
  const services = state.services.filter((s) => s.active);
  const valid = services.some((s) => s.id === initial);
  const [step, setStep] = useState(valid ? 1 : 0);
  const [sid, setSid] = useState(valid ? initial! : "");
  const [staffId, setStaffId] = useState("any");
  const [pick, setPick] = useState<Pick | null>(null);
  const [mode, setMode] = useState<Mode>("video");
  const [note, setNote] = useState("");
  const [who, setWho] = useState({
    contact: "",
    business: "",
    email: "",
    phone: "",
    employees: "",
  });
  const [doneId, setDoneId] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);

  // Back to the top on each new step, but not when the page first opens.
  const seen = useRef(`${step}`);
  useEffect(() => {
    const now = doneId ?? `${step}`;
    if (seen.current === now) return;
    seen.current = now;
    top.current?.scrollIntoView({ block: "start" });
  }, [step, doneId]);

  const sv = sid ? service(sid) : null;
  const people = state.staff.filter((p) => p.services.includes(sid));
  const emailOk = /^\S+@\S+\.\S+$/.test(who.email);
  const size = Number(who.employees);
  const tooBig = guest && size > OFFICE.maxEmployees;
  const whoOk =
    !guest ||
    (who.contact.trim() &&
      who.business.trim() &&
      emailOk &&
      who.phone.trim() &&
      size >= 1 &&
      !tooBig);

  const submit = () => {
    if (!pick || !sv) return;
    let newClient: Client | undefined;
    if (guest)
      newClient = {
        id: `c${Date.now()}`,
        ...who,
        employees: size,
        schedule: "Not given",
        isNew: true,
      };
    const id = book(
      {
        serviceId: sid,
        staffId: pick.staffId,
        date: pick.date,
        start: pick.start,
        mode,
        note: note.trim(),
      },
      newClient?.id,
      newClient,
    );
    if (!id) {
      toast.error("Someone just booked that time. Pick another one.");
      setPick(null);
      setStep(1);
      return;
    }
    setDoneId(id);
  };

  const done = doneId ? state.appts.find((a) => a.id === doneId) : null;
  if (done && sv)
    return (
      <div ref={top} className="p-5">
        <div className="rounded-xl bg-navy p-5 text-white">
          <span className="grid size-11 place-items-center rounded-lg bg-cyan text-navy">
            <Check className="size-6" strokeWidth={3} />
          </span>
          <h2 className="wide mt-4 text-2xl font-bold leading-tight">
            {done.status === "confirmed" ? "You're booked" : "Request sent"}
          </h2>
          <p className="mt-1.5 text-white/80">
            {done.status === "confirmed"
              ? "We saved this time for you."
              : `${person(done.staffId).name} will confirm it. The time is held for you until then.`}
          </p>
          <p className="mt-5 text-lg font-semibold">{longDay(done.date)}</p>
          <p className="tabular text-white/80">
            {time(done.start)} to {time(done.start + done.minutes)},{" "}
            {MODES[done.mode].name.toLowerCase()}
          </p>
        </div>
        <h3 className="mt-5 font-semibold">Have these ready</h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {sv.bring.map((b) => (
            <li key={b} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 bg-red" />
              {b}
            </li>
          ))}
        </ul>
        <div className="mt-6 grid gap-2">
          {onDone && (
            <Btn size="lg" full onClick={() => onDone(done.id)}>
              View appointment
            </Btn>
          )}
          <Btn
            size="lg"
            full
            variant="outline"
            onClick={() =>
              downloadIcs(
                done,
                `${sv.name} with ${person(done.staffId).name}`,
                done.mode === "office" ? OFFICE.address : MODES[done.mode].name,
              )
            }
          >
            <CalendarPlus className="size-5" /> Add to calendar
          </Btn>
          {guest && (
            <Btn
              full
              variant="ghost"
              onClick={() => {
                setDoneId(null);
                setStep(0);
                setPick(null);
                setNote("");
              }}
            >
              Book another time
            </Btn>
          )}
        </div>
      </div>
    );

  return (
    <div ref={top} className="flex min-h-full flex-col">
      <div className="flex items-center gap-2 border-b bg-paper px-3 py-3">
        <button
          type="button"
          aria-label="Back"
          disabled={step === 0 && !onExit}
          onClick={() => (step === 0 ? onExit?.() : setStep(step - 1))}
          className="grid size-10 place-items-center rounded-lg hover:bg-fill disabled:invisible"
        >
          <ChevronLeft className="size-6" />
        </button>
        <h1 className="wide flex-1 text-lg font-bold">{STEPS[step]}</h1>
        <Progress step={step} total={STEPS.length} />
      </div>

      <div className="flex-1 p-4">
        {step === 0 && (
          <div className="space-y-2.5">
            {services.map((s) => (
              <ServiceRow
                key={s.id}
                s={s}
                on={s.id === sid}
                onClick={() => {
                  if (s.id !== sid) {
                    setPick(null);
                    setStaffId("any");
                  }
                  setSid(s.id);
                  if (!s.modes.includes(mode)) setMode(s.modes[0]);
                  setStep(1);
                }}
              />
            ))}
          </div>
        )}

        {step === 1 && sv && (
          <>
            <p className="mb-3 text-sm text-soft">
              {sv.name}, {sv.minutes} min
            </p>
            <div
              className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4"
              role="group"
              aria-label="Accountant"
            >
              {[{ id: "any", name: "Anyone available" }, ...people].map((p) => (
                <button
                  type="button"
                  key={p.id}
                  aria-pressed={staffId === p.id}
                  onClick={() => {
                    setStaffId(p.id);
                    setPick(null);
                  }}
                  className={cn(
                    "h-10 shrink-0 rounded-lg border px-3.5 text-sm font-semibold",
                    staffId === p.id ? "border-navy bg-navy text-white" : "bg-paper",
                  )}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <TimePicker
              key={sid + staffId}
              serviceId={sid}
              staffId={staffId}
              value={pick}
              onPick={setPick}
            />
          </>
        )}

        {step === 2 && sv && (
          <div className="space-y-6">
            <div>
              <p className="mb-2 text-sm font-semibold">How would you like to meet?</p>
              <div className="space-y-2" role="radiogroup" aria-label="How would you like to meet?">
                {sv.modes.map((m) => (
                  <button
                    type="button"
                    key={m}
                    role="radio"
                    aria-checked={mode === m}
                    onClick={() => setMode(m)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left",
                      mode === m ? "border-cyan-deep bg-cyan-tint" : "bg-paper",
                    )}
                  >
                    <ModeIcon mode={m} className="size-5 shrink-0 text-cyan-deep" />
                    <span className="flex-1 text-sm">
                      <b className="block">{MODES[m].name}</b>
                      <span className="text-soft">
                        {guest && m === "phone" ? "We call the number you give us." : MODES[m].hint}
                      </span>
                    </span>
                    {mode === m && <Check className="size-5 text-cyan-deep" />}
                  </button>
                ))}
              </div>
            </div>
            {guest && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Your name">
                  <input
                    className={field}
                    autoComplete="name"
                    value={who.contact}
                    onChange={(e) => setWho({ ...who, contact: e.target.value })}
                  />
                </Field>
                <Field label="Business name">
                  <input
                    className={field}
                    autoComplete="organization"
                    value={who.business}
                    onChange={(e) => setWho({ ...who, business: e.target.value })}
                  />
                </Field>
                <Field label="Email">
                  <input
                    className={field}
                    type="email"
                    autoComplete="email"
                    value={who.email}
                    onChange={(e) => setWho({ ...who, email: e.target.value })}
                  />
                </Field>
                <Field label="Phone">
                  <input
                    className={field}
                    type="tel"
                    autoComplete="tel"
                    value={who.phone}
                    onChange={(e) => setWho({ ...who, phone: e.target.value })}
                  />
                </Field>
                <Field label="Number of employees">
                  <input
                    className={field}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={who.employees}
                    onChange={(e) => setWho({ ...who, employees: e.target.value })}
                  />
                </Field>
                {tooBig && (
                  <p className="rounded-lg bg-warn-tint p-3 text-sm text-warn sm:col-span-2">
                    We work only with businesses of {OFFICE.maxEmployees} employees or less. Call{" "}
                    {OFFICE.phone} if you have questions.
                  </p>
                )}
              </div>
            )}
            <Field label="What should we know? (optional)">
              <textarea
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="For example: two new hires start this month"
                className={cn(field, "h-auto py-2.5")}
              />
              <span className="mt-1.5 block text-xs text-soft">
                Leave out Social Security and bank account numbers. We'll ask for those securely.
              </span>
            </Field>
          </div>
        )}

        {step === 3 && sv && pick && (
          <div className="rounded-xl border bg-paper">
            <div className="border-b p-4">
              <p className="wide text-xl font-bold">{longDay(pick.date)}</p>
              <p className="tabular text-soft">
                {time(pick.start)} to {time(pick.start + sv.minutes)}
              </p>
            </div>
            <dl className="divide-y text-sm">
              {(
                [
                  ["Service", sv.name, 0],
                  ["With", person(pick.staffId).name, 1],
                  ["Meeting", MODES[mode].name, 2],
                  ["For", guest ? who.business : client.business, guest ? 2 : -1],
                  ["Note", note.trim() || "None", 2],
                ] as [string, string, number][]
              ).map(([k, v, to]) => (
                <div key={k} className="flex items-start gap-3 px-4 py-3">
                  <dt className="w-16 shrink-0 text-soft">{k}</dt>
                  <dd className="min-w-0 flex-1 break-words font-semibold">{v}</dd>
                  {to >= 0 && (
                    <button
                      type="button"
                      onClick={() => setStep(to)}
                      className="font-semibold text-cyan-deep"
                      aria-label={`Change ${k.toLowerCase()}`}
                    >
                      Change
                    </button>
                  )}
                </div>
              ))}
            </dl>
            <p className="border-t p-4 text-sm text-soft">
              You can move or cancel up to {state.rules.cancelHours} hours before.
            </p>
          </div>
        )}
      </div>

      {step > 0 && (
        <div className="sticky bottom-0 flex items-center gap-3 border-t bg-paper px-4 pb-6 pt-3">
          {step === 1 && pick && <Avatar person={person(pick.staffId)} />}
          {step === 1 && (
            <Btn full size="lg" disabled={!pick} onClick={() => setStep(2)}>
              {pick ? `Continue with ${time(pick.start)}` : "Pick a time to continue"}
            </Btn>
          )}
          {step === 2 && (
            <Btn full size="lg" disabled={!whoOk} onClick={() => setStep(3)}>
              {whoOk
                ? "Continue"
                : tooBig
                  ? "Over our size limit"
                  : "Fill in your details to continue"}
            </Btn>
          )}
          {step === 3 && (
            <Btn full size="lg" onClick={submit}>
              {state.rules.autoConfirm ? "Book appointment" : "Request appointment"}
            </Btn>
          )}
        </div>
      )}
    </div>
  );
}
