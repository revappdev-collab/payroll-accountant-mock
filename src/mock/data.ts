import { nowMinutes, today, workday } from "@/lib/dates";
import type {
  Appointment,
  Block,
  Client,
  DayHours,
  Message,
  Mode,
  Notice,
  Service,
  Staff,
  Status,
} from "./types";

/* Services, office details and hours come from the client's website. The team, the client
   businesses, appointment lengths and "have ready" lists are sample data. */

export const ME = { client: "c1", staff: "s1" } as const;

export const OFFICE = {
  name: "Payroll Accountant 1804, LLC",
  address: "625 Broad Street, Suite 240, Newark, NJ 07102",
  phone: "347-998-5900",
  hours: "Monday to Friday, 9:00 AM to 9:00 PM Eastern",
  /** The firm only takes on businesses up to this size. */
  maxEmployees: 20,
};

export const MODES: Record<Mode, { name: string; hint: string }> = {
  video: { name: "Video call", hint: "We send a private link with your confirmation." },
  phone: { name: "Phone call", hint: "We call the number on your account." },
  office: { name: "In person", hint: "Meet at our Newark office." },
};

export const STATUS: Record<
  Status,
  { label: string; tone: "warn" | "cyan" | "red" | "ok" | "soft" }
> = {
  requested: { label: "Awaiting confirmation", tone: "warn" },
  confirmed: { label: "Confirmed", tone: "cyan" },
  in_progress: { label: "In progress", tone: "red" },
  completed: { label: "Completed", tone: "ok" },
  cancelled: { label: "Cancelled", tone: "soft" },
  no_show: { label: "No-show", tone: "soft" },
};

const ALL: Mode[] = ["video", "phone", "office"];

export const seedServices = (): Service[] => [
  {
    id: "intro",
    name: "Consultation",
    short: "New here? Start with this one.",
    minutes: 30,
    modes: ALL,
    active: true,
    about:
      "Tell us about your business, how you pay people today and where you want help. We'll point you to the right service.",
    bring: ["Number of employees", "How you run payroll today"],
  },
  {
    id: "hr",
    name: "Human Resources",
    short: "HR checklist and onboarding documents.",
    image: "/img/services/hr.webp",
    minutes: 45,
    modes: ALL,
    active: true,
    about:
      "Go through an HR checklist and the onboarding documents for new hires, including the employment offer letter.",
    bring: ["Roles you are hiring for", "Any offer letter you use now"],
  },
  {
    id: "payroll",
    name: "Payroll Processing",
    short: "Wages worked out and paid correctly.",
    image: "/img/services/payroll.webp",
    minutes: 60,
    modes: ALL,
    active: true,
    about:
      "Set up or review payroll processing for your team, including total wage earnings for each pay period.",
    bring: [
      "Hours or timesheets for the period",
      "W-4 for each employee",
      "Any bonuses or changes",
    ],
  },
  {
    id: "deductions",
    name: "Pre-Tax Deductions",
    short: "Health, dental, 401(k) and other benefits.",
    image: "/img/services/deductions.webp",
    minutes: 45,
    modes: ["video", "office"],
    active: true,
    about:
      "Review the health, dental, 401(k), life insurance and other benefits that can reduce taxable income.",
    bring: ["Current benefit plans", "Employee contribution amounts"],
  },
  {
    id: "garnishments",
    name: "Garnishments",
    short: "Child support, student loan and other orders.",
    image: "/img/services/garnishments.webp",
    minutes: 30,
    modes: ALL,
    active: true,
    about:
      "Received a garnishment letter for an employee? We go through what it asks for and how it is taken from pay.",
    bring: ["The garnishment letter", "The employee's latest pay stub"],
  },
  {
    id: "labor",
    name: "Labor Allocations",
    short: "Labor costs tracked by job or project.",
    image: "/img/services/labor.webp",
    minutes: 45,
    modes: ["video", "office"],
    active: true,
    about: "Use job costing to track the revenue and labor cost of each project or job.",
    bring: ["List of current jobs", "Hours by job, if you track them"],
  },
  {
    id: "reports",
    name: "Payroll Reports",
    short: "Cash requirement, check register and more.",
    image: "/img/services/reports.webp",
    minutes: 30,
    modes: ["video", "phone"],
    active: true,
    about:
      "Read through your payroll reports together, including cash requirements, the check register and deductions.",
    bring: ["Reports you have questions about"],
  },
  {
    id: "tax",
    name: "Payroll Tax Reports",
    short: "Tax reporting for your payroll.",
    minutes: 45,
    modes: ALL,
    active: true,
    about: "Go over your payroll tax reports and any letters you have received.",
    bring: ["Payroll reports for the quarter", "Any IRS or state letters"],
  },
];

const week = (start: number, end: number, off: number[] = []): DayHours[] =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    on: d > 0 && d < 6 && !off.includes(d),
    start: start * 60,
    end: end * 60,
  }));

export const seedStaff = (): Staff[] => [
  {
    id: "s1",
    name: "Nadia Laurent",
    role: "Lead payroll accountant",
    color: "#1b7fa8",
    hours: week(9, 18),
    services: ["intro", "hr", "payroll", "deductions", "garnishments", "labor", "reports", "tax"],
  },
  {
    id: "s2",
    name: "Marcus Bell",
    role: "Payroll tax specialist",
    color: "#962934",
    hours: week(11, 21, [5]),
    services: ["intro", "garnishments", "deductions", "reports", "tax"],
  },
  {
    id: "s3",
    name: "Priya Raman",
    role: "Payroll accountant",
    color: "#081935",
    hours: week(9, 17, [3]),
    services: ["intro", "hr", "payroll", "labor", "reports"],
  },
];

export const seedClients = (): Client[] => [
  {
    id: "c1",
    business: "Harbor Street Bakery",
    contact: "Tess Okafor",
    email: "tess@example.com",
    phone: "(555) 555-0111",
    employees: 14,
    schedule: "Every two weeks",
    isNew: false,
  },
  {
    id: "c2",
    business: "Ridgeline Roofing",
    contact: "Owen Pratt",
    email: "owen@example.com",
    phone: "(555) 555-0122",
    employees: 18,
    schedule: "Weekly",
    isNew: false,
  },
  {
    id: "c3",
    business: "Bright Mile Trucking",
    contact: "Lena Ruiz",
    email: "lena@example.com",
    phone: "(555) 555-0133",
    employees: 9,
    schedule: "Twice a month",
    isNew: false,
  },
  {
    id: "c4",
    business: "Corner Street Diner",
    contact: "Sam Whitlock",
    email: "sam@example.com",
    phone: "(555) 555-0144",
    employees: 6,
    schedule: "Weekly",
    isNew: true,
  },
  {
    id: "c5",
    business: "Maple Dental Studio",
    contact: "Dr. Ivy Chen",
    email: "ivy@example.com",
    phone: "(555) 555-0155",
    employees: 11,
    schedule: "Every two weeks",
    isNew: false,
  },
  {
    id: "c6",
    business: "Northside Landscaping",
    contact: "Jo Delgado",
    email: "jo@example.com",
    phone: "(555) 555-0166",
    employees: 17,
    schedule: "Weekly",
    isNew: true,
  },
  {
    id: "c7",
    business: "Juniper Housekeeping",
    contact: "Amara Diallo",
    email: "amara@example.com",
    phone: "(555) 555-0177",
    employees: 5,
    schedule: "Twice a month",
    isNew: false,
  },
];

export function seedAppointments(base: string): Appointment[] {
  const mins = Object.fromEntries(seedServices().map((s) => [s.id, s.minutes]));
  let n = 2040;
  const a = (
    day: number,
    h: number,
    clientId: string,
    serviceId: string,
    staffId: string,
    mode: Mode,
    status: Status,
    note = "",
    staffNote = "",
  ): Appointment => ({
    id: `PA-${n++}`,
    clientId,
    serviceId,
    staffId,
    date: workday(base, day),
    start: h * 60,
    minutes: mins[serviceId],
    mode,
    status,
    note,
    staffNote,
    ready: [],
  });
  return [
    a(
      -12,
      10,
      "c1",
      "payroll",
      "s1",
      "office",
      "completed",
      "",
      "Moved from weekly to every two weeks. Direct deposit is live for all staff.",
    ),
    a(
      -5,
      14,
      "c1",
      "reports",
      "s1",
      "video",
      "completed",
      "",
      "Overtime for two bakers corrected before the run.",
    ),
    a(-3, 11, "c5", "tax", "s2", "video", "completed"),
    a(-2, 9, "c7", "reports", "s3", "phone", "no_show"),
    a(-1, 13, "c3", "labor", "s3", "office", "completed"),
    // Today
    a(0, 9, "c3", "reports", "s1", "phone", "confirmed", "One new hire this period."),
    a(
      0,
      10,
      "c2",
      "tax",
      "s1",
      "video",
      "confirmed",
      "We received a letter from the state about a late deposit.",
    ),
    a(0, 13, "c5", "deductions", "s1", "video", "confirmed"),
    a(0, 15, "c4", "intro", "s1", "office", "confirmed", "Currently doing payroll by hand."),
    a(0, 11, "c7", "tax", "s2", "phone", "confirmed"),
    a(0, 9.5, "c6", "payroll", "s3", "video", "confirmed"),
    // Ahead
    a(1, 10, "c6", "intro", "s1", "phone", "requested", "Can we talk about paying seasonal crew?"),
    a(1, 11, "c2", "garnishments", "s2", "office", "confirmed"),
    a(1, 14, "c5", "reports", "s1", "video", "confirmed"),
    a(
      2,
      10,
      "c1",
      "reports",
      "s1",
      "video",
      "confirmed",
      "The totals on our last cash report look high.",
    ),
    a(2, 13, "c4", "payroll", "s1", "office", "requested"),
    a(2, 12, "c3", "intro", "s2", "video", "confirmed"),
    a(3, 9, "c7", "hr", "s3", "office", "confirmed"),
    a(3, 11, "c2", "labor", "s1", "video", "confirmed"),
    a(4, 9, "c5", "labor", "s3", "video", "requested"),
    a(5, 15, "c6", "garnishments", "s2", "video", "confirmed"),
  ].map((x) =>
    // Anything already over today has happened.
    x.status === "confirmed" && x.date === today() && x.start + x.minutes <= nowMinutes()
      ? { ...x, status: "completed" as const }
      : x,
  );
}

export const seedBlocks = (base: string): Block[] => [
  {
    id: "b1",
    staffId: "s1",
    date: workday(base, 1),
    start: 12 * 60,
    end: 13 * 60,
    reason: "Lunch",
  },
  {
    id: "b2",
    staffId: "s1",
    date: workday(base, 3),
    start: 14 * 60,
    end: 17 * 60,
    reason: "Training",
  },
];

export const seedNotices = (now: number): Notice[] => [
  {
    id: "n1",
    to: "client",
    title: "Your Payroll Reports appointment is confirmed",
    body: "Nadia Laurent will send the video link before you meet.",
    at: now - 3 * 3600e3,
    read: false,
  },
  {
    id: "n2",
    to: "client",
    title: "Get your documents ready",
    body: "Open your appointment to see what to have on hand.",
    at: now - 26 * 3600e3,
    read: true,
  },
  {
    id: "n3",
    to: "staff",
    title: "New request: Northside Landscaping",
    body: "Consultation by phone.",
    at: now - 40 * 60e3,
    read: false,
  },
];

/** Tess's chat with Nadia about her upcoming Payroll Reports call. */
export const seedMessages = (now: number): Message[] => {
  const m = (
    n: number,
    from: Message["from"],
    hoursAgo: number,
    text: string,
    file?: Message["file"],
  ): Message => ({
    id: `m${n}`,
    clientId: ME.client,
    staffId: "s1",
    from,
    text,
    file,
    at: now - hoursAgo * 3600e3,
    read: from === "client" || hoursAgo > 5,
  });
  return [
    m(
      1,
      "staff",
      50,
      "Hi Tess, thanks for booking the Payroll Reports call. Could you send me the cash requirement report from your last pay period before we meet?",
    ),
    m(2, "client", 27, "Sure. The total looks about $1,200 higher than usual and I can't see why."),
    m(3, "client", 26.9, "Here it is.", {
      name: "Cash requirement - last period.pdf",
      size: 184_000,
    }),
    m(
      4,
      "staff",
      3,
      "Got it, thank you. I can already see two overtime entries that were counted twice. We'll go through the fix together on the call.",
    ),
  ];
};
