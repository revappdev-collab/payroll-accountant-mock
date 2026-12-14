export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};

/** The office runs on Eastern time, so "now" is Eastern wherever the visitor is. */
export const ZONE = "America/New_York";
const eastern = () => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: ZONE,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: +p.hour * 60 + +p.minute };
};

export const today = () => eastern().date;

export const nowMinutes = () => eastern().minutes;

/** Monday of the week that contains the date. */
export const monday = (s: string) => addDays(s, -((parse(s).getDay() + 6) % 7));

/** n-th working day from a date; 0 is the date itself, or the next working day if it falls on a weekend. */
export function workday(s: string, n: number) {
  let d = s;
  const step = n < 0 ? -1 : 1;
  const weekend = (x: string) => [0, 6].includes(parse(x).getDay());
  while (weekend(d)) d = addDays(d, step);
  for (let i = 0; i < Math.abs(n); i++) {
    do d = addDays(d, step);
    while (weekend(d));
  }
  return d;
}

export const time = (m: number) => {
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const fmt = (s: string, o: Intl.DateTimeFormatOptions) =>
  parse(s).toLocaleDateString("en-US", o);

export const dayName = (s: string) => {
  const t = today();
  if (s === t) return "Today";
  if (s === addDays(t, 1)) return "Tomorrow";
  if (s === addDays(t, -1)) return "Yesterday";
  return fmt(s, { weekday: "short", month: "short", day: "numeric" });
};

export const longDay = (s: string) => fmt(s, { weekday: "long", month: "long", day: "numeric" });

export const ago = (at: number) => {
  const m = Math.max(1, Math.round((Date.now() - at) / 60000));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} hr ago` : `${Math.round(h / 24)} d ago`;
};
