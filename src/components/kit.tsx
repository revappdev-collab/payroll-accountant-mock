import { X } from "lucide-react";
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";

import { asset, cn } from "@/lib/utils";
import { STATUS } from "@/mock/data";
import type { Staff, Status } from "@/mock/types";

/** The supplied logo is drawn on navy, so it always sits on a navy surface. */
export const Logo = ({ className }: { className?: string }) => (
  <img
    src={asset("/img/logo.png")}
    alt="Payroll Accountant 1804"
    className={cn("h-auto mix-blend-lighten", className)}
  />
);

/** Full-colour version for white surfaces, as on the website. */
export const LogoColor = ({ className }: { className?: string }) => (
  <img
    src={asset("/img/logo-color.png")}
    alt="Payroll Accountant 1804"
    className={cn("h-auto", className)}
  />
);

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "navy" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  full?: boolean;
};

export function Btn({
  variant = "primary",
  size = "md",
  full,
  className,
  type = "button",
  ...rest
}: BtnProps) {
  return (
    <button
      type={type}
      {...rest}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:opacity-45",
        size === "sm" && "h-9 px-3 text-[13px]",
        size === "md" && "h-11 px-4 text-sm",
        size === "lg" && "h-[52px] px-5 text-base",
        variant === "primary" &&
          "bg-linear-to-b from-red to-red-deep text-white hover:from-red-deep",
        variant === "navy" &&
          "bg-linear-to-b from-[#1b7fa8] to-navy-2 text-white hover:from-navy-2",
        variant === "outline" && "border border-ink/20 bg-paper hover:bg-fill",
        variant === "ghost" && "text-cyan-deep hover:bg-cyan-tint",
        variant === "danger" && "border border-red/40 bg-paper text-red-deep hover:bg-red-tint",
        full && "w-full",
        className,
      )}
    />
  );
}

const TONES = {
  soft: "bg-fill text-soft",
  cyan: "bg-cyan-tint text-cyan-deep",
  red: "bg-red-tint text-red-deep",
  ok: "bg-ok-tint text-ok",
  warn: "bg-warn-tint text-warn",
};
export const Badge = ({
  tone = "soft",
  children,
}: {
  tone?: keyof typeof TONES;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold",
      TONES[tone],
    )}
  >
    {children}
  </span>
);
export const StatusBadge = ({ status }: { status: Status }) => (
  <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>
);

export const Avatar = ({
  person,
  className,
}: {
  person: Pick<Staff, "name" | "color">;
  className?: string;
}) => (
  <span
    aria-hidden
    className={cn(
      "grid size-10 shrink-0 place-items-center rounded-lg text-sm font-bold text-white",
      className,
    )}
    style={{ background: person.color }}
  >
    {person.name
      .split(" ")
      .map((x) => x[0])
      .join("")
      .slice(0, 2)}
  </span>
);

export function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
        on ? "bg-cyan-deep" : "bg-ink/25",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-white shadow transition-all",
          on ? "left-[22px]" : "left-0.5",
        )}
      />
    </button>
  );
}

export const field =
  "h-11 w-full rounded-lg border bg-paper px-3 text-base outline-none focus:border-cyan-deep sm:text-sm";

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold">{label}</span>
    {children}
  </label>
);

/** Slides up inside its positioned parent (phone screen), or centres over the page with `page`. */
export function Sheet({
  title,
  onClose,
  children,
  page,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  page?: boolean;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div
      className={cn(
        "inset-0 z-40 flex",
        page ? "fixed items-center justify-center p-4" : "absolute flex-col justify-end",
      )}
    >
      <button aria-label="Close" className="absolute inset-0 bg-navy/55" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "sheet-up relative overflow-y-auto bg-paper p-5",
          page ? "max-h-[88dvh] w-full max-w-lg rounded-2xl" : "max-h-[88%] rounded-t-2xl pb-8",
        )}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="wide text-lg font-bold">{title}</h2>
          <button
            aria-label="Close"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-lg bg-fill"
          >
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Small rising bars showing how far along the booking is. */
export function Progress({ step, total }: { step: number; total: number }) {
  return (
    <div
      role="img"
      aria-label={`Step ${step + 1} of ${total}`}
      className="flex h-7 items-end gap-1"
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className="w-3"
          style={{
            height: 10 + i * 5,
            clipPath: "polygon(0 5px, 100% 0, 100% 100%, 0 100%)",
            background: i === step ? "#e5262a" : i < step ? "#31c1eb" : "rgb(128 150 180 / .4)",
          }}
        />
      ))}
    </div>
  );
}
