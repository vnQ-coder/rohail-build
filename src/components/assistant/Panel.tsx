"use client";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ArrowUp, RotateCcw, Square, Trash2, X } from "lucide-react";
import { LIMITS } from "@/lib/ai/limits";
import { assistant } from "@/data/assistant";
import { blocksOf, errorText, textOf, toWire } from "@/lib/assistant/messages";
import { spoken } from "@/lib/assistant/pages";
import type { InquiryOutput } from "@/lib/assistant/types";
import { writeDraft } from "@/lib/inquiry-draft";
import Mark from "./Mark";
import Message from "./Message";
import Thinking from "./Thinking";
import Welcome from "./Welcome";
import { action } from "./CopyButton";

const transport = new DefaultChatTransport({
  api: "/api/assistant",
  prepareSendMessagesRequest: ({ id, messages }) => ({ body: { id, messages: toWire(messages) } }),
});

const icon = "flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors disabled:opacity-40";

type Props = { open: boolean; onClose: () => void; /** Days chats are kept, or null when they are not saved. */ retentionDays: number | null };

export default function Panel({ open, onClose, retentionDays }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const [input, setInput] = useState("");
  const [stopped, setStopped] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { messages, sendMessage, regenerate, stop, status, error, setMessages, clearError } = useChat({ transport, throttle: 50 });
  const busy = status === "submitted" || status === "streaming";
  const last = messages.at(-1);

  // The native modal dialog traps focus, closes on Escape, makes the page inert and restores focus.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // On touch screens focusing the field would throw up the keyboard over the welcome text.
      if (window.matchMedia("(pointer: fine)").matches) field.current?.focus();
    }
    if (!open && d.open) d.close();
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Follow new text unless the visitor has scrolled up to read.
  useEffect(() => {
    const el = log.current;
    // The welcome screen reads from the top.
    if (el && following.current) el.scrollTop = messages.length ? el.scrollHeight : 0;
  }, [messages, status, error, open]);

  function ask(text: string) {
    const value = text.trim();
    if (!value || busy) return;
    clearError();
    setStopped(false);
    setInput("");
    following.current = true;
    void sendMessage({ text: value });
    field.current?.focus();
  }

  function retry() {
    clearError();
    setStopped(false);
    following.current = true;
    void regenerate();
    field.current?.focus();
  }

  function halt() {
    setStopped(true);
    void stop();
    field.current?.focus();
  }

  function clear() {
    void stop();
    clearError();
    setStopped(false);
    setMessages([]);
    field.current?.focus();
  }

  function review(draft: InquiryOutput["draft"]) {
    writeDraft(draft);
    onClose();
    if (pathname !== "/contact") router.push("/contact");
  }

  const running = last?.role === "assistant" ? blocksOf(last).findLast((b) => b.kind === "step" && b.step.state === "running") : undefined;
  const writing = status === "streaming" && last?.role === "assistant" && Boolean(textOf(last));
  const step = running?.kind === "step" ? running.step.label : writing ? "Composing the response" : undefined;
  const activity = busy ? (step ?? `${assistant.name} is thinking`) : "";
  // Screen readers get each finished reply once, not every token.
  const announcement = busy ? activity : last?.role === "assistant" && !error ? `Reply from ${assistant.name}. ${spoken(textOf(last))}` : "";

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-labelledby="assistant-title"
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-none flex-col border-line bg-obsidian p-0 text-ink backdrop:bg-obsidian/70 open:flex motion-safe:open:animate-slide-in md:max-w-panel md:border-l"
    >
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Mark busy={busy} className="size-9" />
          <div className="min-w-0">
            <h2 id="assistant-title" className="font-display text-lg font-bold leading-tight">{assistant.name}<span className="text-lime">.</span></h2>
            <p className="text-xs leading-snug text-muted">{assistant.role}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={clear} disabled={!messages.length} aria-label="Clear conversation" className={`${icon} border-line hover:border-lime hover:text-lime`}><Trash2 size={16} aria-hidden /></button>
          <button type="button" onClick={onClose} aria-label="Close assistant" className={`${icon} border-line hover:border-lime hover:text-lime`}><X size={18} aria-hidden /></button>
        </div>
      </header>

      <div
        ref={log}
        tabIndex={0}
        aria-label="Conversation"
        role="region"
        onScroll={(e) => {
          const el = e.currentTarget;
          following.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-5"
      >
        {!messages.length && <Welcome onAsk={ask} />}
        <ol className="flex flex-col gap-7">
          {messages.map((m) => <Message key={m.id} message={m} complete={!(busy && m === last)} onNavigate={onClose} onReview={review} />)}
        </ol>
        {busy && <Thinking label={step} />}
        {(error || (stopped && !busy)) && (
          <div role={error ? "alert" : "status"} className={`mt-4 rounded-lg border p-3 text-sm ${error ? "border-danger/40 bg-danger/10 text-danger-soft" : "border-line text-muted"}`}>
            <p>{error ? errorText(error) : "Reply stopped."}</p>
            <button type="button" onClick={retry} className={action}><RotateCcw size={14} aria-hidden /> Retry</button>
          </div>
        )}
      </div>

      <p className="sr-only" role="status">{announcement}</p>

      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          ask(input);
        }}
        className="px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 md:px-4"
      >
        <div className="flex items-end gap-2 rounded-3xl border border-line bg-graphite py-2 pl-4 pr-2 transition-colors focus-within:border-lime">
          <label htmlFor="assistant-input" className="sr-only">Your message</label>
          <textarea
            id="assistant-input"
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              ask(input);
            }}
            rows={1}
            maxLength={LIMITS.userMessageChars}
            placeholder={`Message ${assistant.name}`}
            className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-6 text-ink outline-none placeholder:text-muted/85 focus-visible:outline-none md:text-[0.95rem]"
          />
          {busy ? (
            <button type="button" onClick={halt} aria-label="Stop generating" className={`${icon} border-lime text-lime`}><Square size={14} aria-hidden /></button>
          ) : (
            <button type="submit" disabled={!input.trim()} aria-label="Send message" className={`${icon} border-lime bg-lime text-obsidian`}><ArrowUp size={18} aria-hidden /></button>
          )}
        </div>
        <p className="mt-2 px-2 text-center text-micro leading-relaxed text-muted">
          AI assistant, can make mistakes. {retentionDays ? `Chats are saved for ${retentionDays} days.` : "Chats are not saved."}{" "}
          <Link href="/privacy" onClick={onClose} className="underline underline-offset-2 hover:text-lime">Privacy</Link>
        </p>
      </form>
    </dialog>
  );
}
