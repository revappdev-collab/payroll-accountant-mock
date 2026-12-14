import { Link, useRouter } from "@tanstack/react-router";
import { ChevronLeft, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Fills a phone; on a wide screen it stays phone-width. The framed version is preview.html. */
export const AppFrame = ({ children }: { children: ReactNode }) => (
  <div className="bg-fill">
    <div className="relative mx-auto h-dvh max-w-[430px] overflow-hidden bg-ground">{children}</div>
  </div>
);

export const Screen = ({
  header,
  footer,
  children,
  className,
}: {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <div className="relative flex h-full flex-col">
    {header}
    <main className={cn("no-scrollbar min-h-0 flex-1 overflow-y-auto", className)}>{children}</main>
    {footer}
  </div>
);

export function TopBar({ title, right }: { title: string; right?: ReactNode }) {
  const router = useRouter();
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b bg-paper px-2">
      <button
        aria-label="Back"
        onClick={() => router.history.back()}
        className="grid size-10 place-items-center rounded-lg hover:bg-fill"
      >
        <ChevronLeft className="size-6" />
      </button>
      <h1 className="wide flex-1 truncate text-lg font-bold">{title}</h1>
      {right}
    </header>
  );
}

export const Head = ({ title, right }: { title: string; right?: ReactNode }) => (
  <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b bg-paper px-5">
    <h1 className="wide text-2xl font-bold">{title}</h1>
    {right}
  </header>
);

export type Tab = { to: string; label: string; icon: LucideIcon; badge?: number; exact?: boolean };

export function TabBar({ tabs }: { tabs: Tab[] }) {
  return (
    <nav className="flex shrink-0 border-t bg-paper px-1 pb-[max(env(safe-area-inset-bottom),16px)] pt-1">
      {tabs.map((t) => (
        <Link
          key={t.to}
          to={t.to}
          activeOptions={{ exact: t.exact ?? false }}
          className="relative flex flex-1 flex-col items-center gap-1 border-t-2 border-transparent pt-1.5 text-[11px] font-semibold text-soft"
          activeProps={{ className: "!border-red !text-ink", "aria-current": "page" }}
        >
          <span className="relative">
            <t.icon className="size-[22px]" />
            {!!t.badge && (
              <span className="tabular absolute -right-2.5 -top-1 grid min-w-[17px] place-items-center rounded-full bg-red px-1 text-[10px] font-bold leading-[17px] text-white">
                {t.badge}
              </span>
            )}
          </span>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
