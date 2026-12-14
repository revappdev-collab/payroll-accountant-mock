import {
  ArrowRight,
  Clock,
  MapPin,
  Phone,
  CalendarPlus,
  LayoutDashboard,
  RotateCcw,
  Smartphone,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { BookingFlow } from "@/components/Booking";
import { Logo, LogoColor } from "@/components/kit";
import { asset } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { OFFICE } from "@/mock/data";
import parts from "@/parts.json";

/** Start page: choose which part of the mockup to open. */
export function HubScreen() {
  const { reset } = useStore();
  const staffSide = [
    {
      href: "/staff/preview.html",
      icon: UserRound,
      title: "Accountant app",
      body: "Daily schedule, booking requests, meeting summaries, working hours and blocked time.",
    },
    {
      href: "/admin",
      icon: LayoutDashboard,
      title: "Office dashboard",
      body: "Every calendar in one view, plus clients, services, the team and booking rules.",
    },
  ];
  const links = [
    {
      href: "/client/preview.html",
      icon: Smartphone,
      title: "Client app",
      body: "Small businesses book, move and cancel appointments and see what to have ready.",
    },
    ...(parts.staffSide ? staffSide : []),
    ...(parts.websitePage
      ? [
          {
            href: "/book",
            icon: CalendarPlus,
            title: "Website booking page",
            body: "Where the website's Book an Appointment button goes. No account needed.",
          },
        ]
      : []),
  ];
  return (
    <div className="min-h-dvh bg-navy text-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <div className="relative flex flex-col justify-between overflow-hidden px-6 pb-10 pt-8 sm:px-12 lg:min-h-dvh lg:py-12">
        <Logo className="w-56 sm:w-72" />
        <div className="relative mt-14 lg:mt-0">
          <h1 className="wide max-w-xl text-4xl font-bold leading-[1.08] sm:text-5xl xl:text-6xl">
            Payroll help, booked in a minute.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/75">
            An interactive mockup of appointment booking for Payroll Accountant 1804. Pick a
            service, choose an open time and confirm in a few taps.
          </p>
        </div>
        <div aria-hidden className="mt-12 hidden h-40 items-end gap-3 lg:flex">
          {[34, 52, 70, 100, 128, 160].map((h, i) => (
            <span
              key={h}
              className="bar w-14"
              style={{
                height: h,
                ["--bar-a" as string]: i === 5 ? "#962934" : "#14608a",
                ["--bar-b" as string]: i === 5 ? "#e5262a" : "#31c1eb",
              }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col justify-center bg-ground px-6 py-10 text-ink sm:px-12">
        <ul className="divide-y border-y">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="group flex items-center gap-4 py-6">
                <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-navy text-cyan">
                  <l.icon className="size-6" />
                </span>
                <span className="flex-1">
                  <span className="wide block text-xl font-bold">{l.title}</span>
                  <span className="mt-0.5 block text-soft">{l.body}</span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-red transition-transform group-hover:translate-x-1" />
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-soft">
          <p>Team members, client businesses and appointments are sample data.</p>
          <button
            onClick={() => {
              reset();
              toast.success("Sample data restored");
            }}
            className="inline-flex h-11 items-center gap-2 font-semibold text-ink"
          >
            <RotateCcw className="size-4" />
            Reset sample data
          </button>
        </div>
      </div>
    </div>
  );
}

/** Public page reached from the website. Same booking flow, with contact details instead of an account. */
export function BookPage({ service }: { service?: string }) {
  return (
    <div className="min-h-dvh bg-paper lg:p-6">
      <header className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-4 lg:px-0 lg:pb-6 lg:pt-0">
        <a href="/" aria-label="Home">
          <LogoColor className="w-32 sm:w-40" />
        </a>
        <a
          href={`tel:${OFFICE.phone}`}
          className="flex h-12 items-center gap-2 rounded-lg bg-linear-to-b from-red to-red-deep px-4 text-sm font-semibold text-white sm:px-6 sm:text-base"
        >
          <Phone className="size-4" />
          <span className="hidden sm:inline">Call</span> {OFFICE.phone}
        </a>
      </header>
      <div className="mx-auto max-w-[1400px] lg:grid lg:grid-cols-[minmax(340px,460px)_1fr] lg:items-start lg:gap-6">
        <aside className="mx-4 rounded-xl bg-navy p-5 text-white lg:sticky lg:top-6 lg:mx-0 lg:p-9">
          <h1 className="wide text-2xl font-bold leading-snug lg:text-4xl">Book an appointment</h1>
          <p className="mt-3 leading-relaxed text-white/80">
            Personal payroll and HR guidance for small businesses with {OFFICE.maxEmployees}{" "}
            employees or less.
          </p>
          <img
            src={asset("/img/services/hr.webp")}
            alt=""
            className="mt-7 hidden aspect-[4/3] w-full rounded-xl object-cover lg:block"
          />
          <ul className="mt-7 hidden space-y-3 text-sm text-white/80 lg:block">
            <li className="flex gap-3">
              <MapPin className="size-5 shrink-0 text-cyan" />
              {OFFICE.address}
            </li>
            <li className="flex gap-3">
              <Clock className="size-5 shrink-0 text-cyan" />
              {OFFICE.hours}
            </li>
          </ul>
        </aside>
        <main className="mt-4 w-full lg:mt-0">
          <div className="bg-ground lg:overflow-clip lg:rounded-xl lg:border">
            <BookingFlow guest serviceId={service} />
          </div>
        </main>
      </div>
    </div>
  );
}
