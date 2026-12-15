export type Mode = "video" | "phone" | "office";
export type Status =
  "requested" | "confirmed" | "in_progress" | "completed" | "cancelled" | "no_show";

export type Service = {
  id: string;
  name: string;
  short: string;
  /** Photo from the website, where it has one. */
  image?: string;
  about: string;
  minutes: number;
  /** What the client should have ready. */
  bring: string[];
  modes: Mode[];
  active: boolean;
};

export type DayHours = { on: boolean; start: number; end: number };

export type Staff = {
  id: string;
  name: string;
  role: string;
  color: string;
  services: string[];
  /** Index 0 = Sunday. Times are minutes after midnight. */
  hours: DayHours[];
};

export type Block = {
  id: string;
  staffId: string;
  date: string;
  start: number;
  end: number;
  reason: string;
};

export type Client = {
  id: string;
  business: string;
  contact: string;
  email: string;
  phone: string;
  employees: number;
  schedule: "Weekly" | "Every two weeks" | "Twice a month" | "Monthly" | "Not given";
  isNew: boolean;
};

export type Appointment = {
  id: string;
  clientId: string;
  serviceId: string;
  staffId: string;
  /** YYYY-MM-DD */
  date: string;
  start: number;
  minutes: number;
  mode: Mode;
  status: Status;
  note: string;
  staffNote: string;
  ready: string[];
};

export type Notice = {
  id: string;
  to: "client" | "staff";
  title: string;
  body: string;
  at: number;
  read: boolean;
  apptId?: string;
  /** Which accountant a "staff" notice is for. */ staffId?: string;
  /** Which client a "client" notice is for. */ clientId?: string;
};

export type Rules = {
  noticeHours: number;
  daysAhead: number;
  buffer: number;
  autoConfirm: boolean;
  cancelHours: number;
};

/** One chat message between a client and an accountant. */
export type Message = {
  id: string;
  clientId: string;
  staffId: string;
  from: "client" | "staff";
  text: string;
  /** A file the client attached; only its name and size are kept. */
  file?: { name: string; size: number };
  at: number;
  read: boolean;
};
