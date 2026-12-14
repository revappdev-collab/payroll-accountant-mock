import { Link, useNavigate } from "@tanstack/react-router";
import { Check, ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Btn, Field, Logo, Progress, field } from "@/components/kit";
import { useStore } from "@/lib/store";
import { asset, cn } from "@/lib/utils";
import { OFFICE } from "@/mock/data";

/* ───────────────────────── Splash and onboarding ───────────────────────── */

const SLIDES: { title: string; body: string; art: ReactNode }[] = [
  {
    title: "Payroll help made personal",
    body: `Payroll and HR support for small businesses with ${OFFICE.maxEmployees} employees or less.`,
    art: <img src={asset("/img/services/hr.webp")} alt="" className="size-full object-cover" />,
  },
  {
    title: "Pick a time that suits you",
    body: "Choose a service and see what's open. The taller the bar, the more times are free.",
    art: (
      <div className="flex size-full items-end justify-center gap-3 bg-ground px-8 pt-20">
        {[120, 190, 80, 250, 160].map((h, i) => (
          <div key={h} className="flex flex-1 flex-col items-center gap-2 pb-7">
            <span
              className="bar bar-grow block w-full"
              style={{
                height: h,
                animationDelay: `${i * 70}ms`,
                ["--bar-a" as string]: i === 3 ? "#962934" : "#1f7ea6",
                ["--bar-b" as string]: i === 3 ? "#e5262a" : "#31c1eb",
              }}
            />
            <span className={cn("text-sm", i === 3 ? "font-bold text-ink" : "text-soft")}>
              {["Mon", "Tue", "Wed", "Thu", "Fri"][i]}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Arrive ready",
    body: "See what to have on hand for each appointment. Move or cancel if your plans change.",
    art: (
      <div className="relative size-full">
        <img
          src={asset("/img/services/reports.webp")}
          alt=""
          className="size-full object-cover object-[50%_20%]"
        />
        <ul className="absolute inset-x-6 bottom-6 space-y-2.5 rounded-xl bg-paper p-4 text-sm font-semibold text-ink">
          {["Hours or timesheets", "W-4 for each employee"].map((x) => (
            <li key={x} className="flex items-center gap-3">
              <span className="grid size-6 place-items-center rounded-md bg-cyan-deep text-white">
                <Check className="size-4" strokeWidth={3} />
              </span>
              {x}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
];

export function Welcome() {
  const navigate = useNavigate();
  const [splash, setSplash] = useState(true);
  const [i, setI] = useState(0);
  const from = useRef<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2200);
    return () => clearTimeout(t);
  }, []);

  if (splash)
    return (
      <button
        aria-label="Payroll Accountant 1804. Continue"
        onClick={() => setSplash(false)}
        className="grid h-full w-full place-items-center bg-navy"
      >
        <span className="relative block w-72">
          <Logo className="splash-mark w-full" />
          <Logo className="splash-name absolute inset-0 w-full" />
        </span>
      </button>
    );

  const last = i === SLIDES.length - 1;
  const done = () => navigate({ to: "/client/sign-in", replace: true });
  const s = SLIDES[i];
  return (
    <div
      className="flex h-full touch-pan-y select-none flex-col bg-navy text-white"
      onPointerDown={(e) => (from.current = e.clientX)}
      onPointerUp={(e) => {
        const dx = from.current === null ? 0 : e.clientX - from.current;
        from.current = null;
        if (dx < -50 && !last) setI(i + 1);
        if (dx > 50 && i > 0) setI(i - 1);
      }}
    >
      <div className="flex h-14 shrink-0 items-center justify-between px-3">
        <button
          aria-label="Back"
          onClick={() => setI(i - 1)}
          className={cn("grid size-11 place-items-center", i === 0 && "invisible")}
        >
          <ChevronLeft className="size-6" />
        </button>
        <button
          onClick={done}
          className={cn("h-11 px-3 text-sm font-semibold text-white/80", last && "invisible")}
        >
          Skip
        </button>
      </div>
      <div key={i} className="pointer-events-none mx-5 min-h-0 flex-1 overflow-hidden rounded-2xl">
        {s.art}
      </div>
      <div className="shrink-0 px-6 pb-8 pt-7">
        <div className="min-h-36" aria-live="polite">
          <h1 className="wide text-[26px] leading-snug">{s.title}</h1>
          <p className="mt-2.5 leading-relaxed text-white/80">{s.body}</p>
        </div>
        <div className="mt-4 flex items-end justify-between gap-6">
          <Progress step={i} total={SLIDES.length} />
          <Btn size="lg" className="min-w-40" onClick={last ? done : () => setI(i + 1)}>
            {last ? "Get started" : "Next"}
          </Btn>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── Sign in and up ───────────────────────────── */

const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

const AuthFrame = ({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children: ReactNode;
}) => (
  <div className="no-scrollbar h-full overflow-y-auto bg-navy">
    <div className="flex min-h-full flex-col">
      <div className="px-6 pb-7 pt-6 text-white">
        <Logo className="w-40" />
        <h1 className="wide mt-8 text-[26px] leading-snug">{title}</h1>
        <p className="mt-1.5 text-white/80">{sub}</p>
      </div>
      <div className="flex-1 rounded-t-2xl bg-paper px-6 pb-10 pt-7">{children}</div>
    </div>
  </div>
);

function Password({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        aria-label="Password"
        className={cn(field, "pr-12")}
        type={show ? "text" : "password"}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        aria-label={show ? "Hide password" : "Show password"}
        onClick={() => setShow(!show)}
        className="absolute right-0 top-0 grid size-11 place-items-center text-soft"
      >
        {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  );
}

const Problem = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="rounded-lg bg-red-tint p-3 text-sm text-red-deep">
    {children}
  </p>
);

/** Filled in with the sample client, so one tap opens the app. Nothing is checked or sent. */
export function SignIn() {
  const { signIn } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("tess@example.com");
  const [password, setPassword] = useState("sample-only");
  const [problem, setProblem] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) return setProblem("Enter your full email address.");
    if (!password) return setProblem("Enter your password.");
    if (!signIn(email)) return setProblem("No account uses this email. Create one below.");
    navigate({ to: "/client", replace: true });
  };
  return (
    <AuthFrame title="Sign in" sub="Book and manage your appointments.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Email">
          <input
            className={field}
            type="email"
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-semibold">Password</p>
          <Password value={password} onChange={setPassword} />
        </div>
        {problem && <Problem>{problem}</Problem>}
        <Btn type="submit" full size="lg">
          Sign in
        </Btn>
        <Btn
          full
          variant="ghost"
          onClick={() =>
            emailOk(email)
              ? toast("In the finished app, we email you a reset link.")
              : setProblem("Enter your email first, then tap Forgot password.")
          }
        >
          Forgot password?
        </Btn>
      </form>
      <p className="mt-6 border-t pt-5 text-center text-sm text-soft">
        New here?{" "}
        <Link to="/client/sign-up" className="inline-block py-2 font-semibold text-cyan-deep">
          Create an account
        </Link>
      </p>
    </AuthFrame>
  );
}

export function SignUp() {
  const { state, signUp } = useStore();
  const navigate = useNavigate();
  const [f, setF] = useState({ contact: "", business: "", email: "", phone: "", employees: "" });
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState("");
  const size = Number(f.employees);
  const put = (k: keyof typeof f) => ({
    className: field,
    value: f[k],
    onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const email = f.email.trim();
    if (!f.contact.trim() || !f.business.trim() || !f.phone.trim())
      return setProblem("Enter your name, business and phone.");
    if (!emailOk(email)) return setProblem("Enter your full email address.");
    if (state.clients.some((c) => c.email.toLowerCase() === email.toLowerCase()))
      return setProblem("This email already has an account. Sign in instead.");
    if (!Number.isInteger(size) || size < 1)
      return setProblem("Enter how many employees you have.");
    if (size > OFFICE.maxEmployees)
      return setProblem(
        `We work only with businesses of ${OFFICE.maxEmployees} employees or less. Call ${OFFICE.phone} if you have questions.`,
      );
    if (password.length < 8) return setProblem("Use at least 8 characters for your password.");
    signUp({
      contact: f.contact.trim(),
      business: f.business.trim(),
      email,
      phone: f.phone.trim(),
      employees: size,
    });
    navigate({ to: "/client", replace: true });
  };
  return (
    <AuthFrame title="Create an account" sub="Tell us about you and your business.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Your name">
          <input {...put("contact")} autoComplete="name" />
        </Field>
        <Field label="Business name">
          <input {...put("business")} autoComplete="organization" />
        </Field>
        <Field label="Email">
          <input {...put("email")} type="email" autoComplete="email" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Phone">
            <input {...put("phone")} type="tel" autoComplete="tel" />
          </Field>
          <Field label="Employees">
            <input {...put("employees")} type="number" inputMode="numeric" min={1} />
          </Field>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-semibold">Password</p>
          <Password value={password} onChange={setPassword} />
        </div>
        {problem && <Problem>{problem}</Problem>}
        <Btn type="submit" full size="lg">
          Create account
        </Btn>
      </form>
      <p className="mt-6 border-t pt-5 text-center text-sm text-soft">
        Already have an account?{" "}
        <Link to="/client/sign-in" className="inline-block py-2 font-semibold text-cyan-deep">
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}
