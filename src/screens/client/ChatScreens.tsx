import { Link, useRouter } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, FileText, Paperclip, SendHorizontal } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Avatar } from "@/components/kit";
import { Head, Screen, TopBar } from "@/components/Phone";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { OFFICE } from "@/mock/data";
import type { Message } from "@/mock/types";

import { Tabs } from "./ClientScreens";

// Chat times use the phone's own clock, like any messaging app.
const dayKey = (at: number) => new Date(at).toLocaleDateString("en-CA");

const clock = (at: number) =>
  new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

/** "Today", "Yesterday", or a short date. */
function dayLabel(at: number) {
  const k = dayKey(at);
  if (k === dayKey(Date.now())) return "Today";
  if (k === dayKey(Date.now() - 864e5)) return "Yesterday";
  return new Date(at).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** Time for the chat list: a clock time today, otherwise the day. */
const when = (at: number) => (dayKey(at) === dayKey(Date.now()) ? clock(at) : dayLabel(at));

const size = (b: number) =>
  b < 1e6 ? `${Math.max(1, Math.round(b / 1e3))} KB` : `${(b / 1e6).toFixed(1)} MB`;

const preview = (m: Message) => (m.text ? m.text : `Sent ${m.file?.name ?? "a file"}`);

/** The signed-in client's messages, by accountant. */
export function useChats() {
  const { state } = useStore();
  const mine = state.messages.filter((m) => m.clientId === state.clientId);
  return {
    thread: (staffId: string) =>
      mine.filter((m) => m.staffId === staffId).sort((a, b) => a.at - b.at),
    unread: mine.filter((m) => m.from === "staff" && !m.read).length,
  };
}

export function ClientChats() {
  const { state, typing } = useStore();
  const { thread } = useChats();
  const rows = state.staff
    .map((p) => {
      const t = thread(p.id);
      return {
        p,
        last: t.at(-1),
        unread: t.filter((m) => m.from === "staff" && !m.read).length,
      };
    })
    .sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0));

  return (
    <Screen header={<Head title="Chat" />} footer={<Tabs />}>
      <p className="px-5 pb-1 pt-4 text-sm text-soft">
        Message our accountants between appointments. We reply {OFFICE.hours}.
      </p>
      <ul className="m-4 divide-y overflow-hidden rounded-xl border bg-paper">
        {rows.map(({ p, last, unread }) => (
          <li key={p.id}>
            <Link
              to="/client/chat/$id"
              params={{ id: p.id }}
              className="flex items-center gap-3 p-3.5 hover:bg-fill/60"
            >
              <Avatar person={p} className="size-12 text-base" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <b className="truncate">{p.name}</b>
                  {last && <span className="shrink-0 text-xs text-soft">{when(last.at)}</span>}
                </span>
                <span className="block truncate text-sm text-soft">{p.role}</span>
                <span
                  className={cn(
                    "mt-0.5 flex items-center gap-2 text-sm",
                    unread ? "font-semibold text-ink" : "text-soft",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">
                    {typing.includes(p.id) ? (
                      <span className="text-cyan-deep">Typing…</span>
                    ) : last ? (
                      `${last.from === "client" ? "You: " : ""}${preview(last)}`
                    ) : (
                      <span className="text-cyan-deep">Start a conversation</span>
                    )}
                  </span>
                  {!!unread && (
                    <span className="tabular grid min-w-5 place-items-center rounded-full bg-red px-1.5 text-[11px] font-bold leading-5 text-white">
                      {unread}
                    </span>
                  )}
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-soft" />
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

const STARTERS = [
  "I have a question about my payroll",
  "Can I move my appointment?",
  "How much does your service cost?",
];

export function ClientChat({ id }: { id: string }) {
  const { state, person, send, readChat, typing } = useStore();
  const { thread } = useChats();
  const router = useRouter();
  const [text, setText] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const first = useRef(true);

  const p = state.staff.find((x) => x.id === id);
  const list = p ? thread(p.id) : [];
  const isTyping = typing.includes(id);

  useEffect(() => {
    if (p) readChat(p.id);
  }, [p, list.length, readChat]);

  // Jump to the newest message on open, then glide to each new one.
  useLayoutEffect(() => {
    end.current?.scrollIntoView({ block: "end", behavior: first.current ? "auto" : "smooth" });
    first.current = false;
  }, [list.length, isTyping]);

  if (!p)
    return (
      <Screen header={<TopBar title="Chat" />}>
        <p className="p-6 text-soft">We can't find this conversation.</p>
      </Screen>
    );

  const go = (body: string) => {
    const t = body.trim();
    if (!t) return;
    send(p.id, t);
    setText("");
    if (box.current) box.current.style.height = "";
  };
  const firstName = p.name.split(" ")[0];

  return (
    <Screen
      className="bg-ground"
      header={
        <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-paper px-2">
          <button
            aria-label="Back"
            onClick={() => router.history.back()}
            className="grid size-10 place-items-center rounded-lg hover:bg-fill"
          >
            <ChevronLeft className="size-6" />
          </button>
          <Avatar person={p} />
          <span className="min-w-0 flex-1">
            <b className="block truncate">{p.name}</b>
            <span
              className={cn("block truncate text-xs", isTyping ? "text-cyan-deep" : "text-soft")}
            >
              {isTyping ? "Typing…" : p.role}
            </span>
          </span>
        </header>
      }
      footer={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(text);
          }}
          className="flex shrink-0 items-end gap-2 border-t bg-paper px-3 pb-7 pt-2.5"
        >
          <input
            ref={file}
            type="file"
            className="hidden"
            accept=".pdf,.csv,.xls,.xlsx,.doc,.docx,image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) send(p.id, "", { name: f.name, size: f.size });
              e.target.value = "";
            }}
          />
          <button
            type="button"
            aria-label="Attach a file"
            onClick={() => file.current?.click()}
            className="grid size-11 shrink-0 place-items-center rounded-full text-soft hover:bg-fill"
          >
            <Paperclip className="size-5" />
          </button>
          <textarea
            ref={box}
            rows={1}
            value={text}
            aria-label={`Message ${firstName}`}
            placeholder={`Message ${firstName}`}
            onChange={(e) => {
              setText(e.target.value);
              e.target.style.height = "";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                go(text);
              }
            }}
            className="no-scrollbar max-h-[120px] min-h-11 flex-1 resize-none rounded-[22px] border bg-ground px-4 py-[11px] text-[15px] leading-5 outline-none focus:border-cyan-deep"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!text.trim()}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-red text-white transition disabled:bg-fill disabled:text-soft"
          >
            <SendHorizontal className="size-5" />
          </button>
        </form>
      }
    >
      <div className="space-y-1.5 px-4 py-4">
        {list.length === 0 && (
          <div className="mx-auto mt-6 max-w-[290px] text-center">
            <Avatar person={p} className="mx-auto size-16 text-xl" />
            <p className="wide mt-3 text-lg font-bold">Say hello to {firstName}</p>
            <p className="mt-1 text-sm text-soft">
              Ask a question or send a document. {firstName} usually replies within the hour during
              office hours.
            </p>
            <div className="mt-5 grid gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => go(s)}
                  className="rounded-xl border bg-paper px-4 py-3 text-sm font-semibold text-cyan-deep hover:bg-fill/60"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {list.map((m, i) => {
          const mine = m.from === "client";
          const newDay = i === 0 || dayKey(list[i - 1].at) !== dayKey(m.at);
          const lastOfRun = list[i + 1]?.from !== m.from || dayKey(list[i + 1].at) !== dayKey(m.at);
          return (
            <div key={m.id}>
              {newDay && (
                <p className="py-3 text-center text-xs font-semibold text-soft">{dayLabel(m.at)}</p>
              )}
              <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[78%] rounded-[18px] px-3.5 py-2.5 text-[15px] leading-snug",
                    mine ? "bg-navy text-white" : "border bg-paper",
                    lastOfRun && (mine ? "rounded-br-md" : "rounded-bl-md"),
                  )}
                >
                  {m.file && (
                    <span
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl p-2.5",
                        mine ? "bg-white/12" : "bg-fill",
                        m.text && "mb-2",
                      )}
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-red text-white">
                        <FileText className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <b className="block truncate text-sm">{m.file.name}</b>
                        <span className={cn("text-xs", mine ? "text-white/70" : "text-soft")}>
                          {size(m.file.size)}
                        </span>
                      </span>
                    </span>
                  )}
                  {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                </div>
              </div>
              {lastOfRun && (
                <p className={cn("mt-1 px-1 text-[11px] text-soft", mine && "text-right")}>
                  {clock(m.at)}
                </p>
              )}
            </div>
          );
        })}
        {isTyping && (
          <div className="flex pt-1" aria-live="polite">
            <span className="sr-only">{firstName} is typing</span>
            <span
              aria-hidden
              className="flex gap-1 rounded-[18px] rounded-bl-md border bg-paper px-4 py-3.5"
            >
              {[0, 1, 2].map((d) => (
                <span
                  key={d}
                  className="typing-dot size-2 rounded-full bg-soft"
                  style={{ animationDelay: `${d * 160}ms` }}
                />
              ))}
            </span>
          </div>
        )}
        <div ref={end} />
      </div>
    </Screen>
  );
}
