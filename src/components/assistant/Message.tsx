"use client";
import Link from "next/link";
import { AlertCircle, Check } from "lucide-react";
import type { UIMessage } from "ai";
import { assistant } from "@/data/assistant";
import { blocksOf, copyText, sourcesOf, textOf } from "@/lib/assistant/messages";
import type { InquiryOutput } from "@/lib/assistant/types";
import ToolCard from "./Cards";
import CopyButton, { action } from "./CopyButton";
import Mark from "./Mark";
import RichText from "./RichText";

type Props = { message: UIMessage; complete: boolean; onNavigate: () => void; onReview: (draft: InquiryOutput["draft"]) => void };

export default function Message({ message, complete, onNavigate, onReview }: Props) {
  if (message.role === "user") {
    return (
      <li className="ml-10 self-end rounded-3xl rounded-br-lg bg-surface px-4 py-3 motion-safe:animate-appear">
        <span className="sr-only">You said: </span>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{textOf(message)}</p>
      </li>
    );
  }
  const blocks = blocksOf(message);
  const sources = sourcesOf(message);
  const text = copyText(message);
  if (!blocks.length) return null;
  return (
    <li className="space-y-3 motion-safe:animate-appear">
      <p className="flex items-center gap-2.5 font-display text-sm font-semibold">
        <Mark busy={!complete} className="size-6" />
        {assistant.name}<span className="sr-only"> said:</span>
      </p>
      {blocks.map((b, i) => {
        if (b.kind === "text") return <RichText key={b.id} text={b.text} writing={!complete && i === blocks.length - 1} onNavigate={onNavigate} />;
        if (b.kind === "card") return <ToolCard key={b.id} card={b.card} onNavigate={onNavigate} onReview={onReview} />;
        // Running steps are shown by the thinking indicator; one cut off by Stop is simply dropped.
        if (b.step.state === "running") return null;
        const Icon = b.step.state === "done" ? Check : AlertCircle;
        return (
          <p key={`step-${b.step.id}`} className="flex items-center gap-2 font-mono text-micro uppercase tracking-node text-muted">
            <Icon size={12} aria-hidden className={b.step.state === "failed" ? "text-danger" : "text-lime"} />
            {b.step.label}
          </p>
        );
      })}
      {complete && sources.length > 0 && (
        <div>
          <p className="font-mono text-micro uppercase tracking-node text-muted">Related pages</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {sources.map((s) => (
              <li key={s.url}>
                <Link href={s.url} onClick={onNavigate} className={`${action} rounded-full border border-line px-3 hover:border-lime`}>{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {complete && text && <CopyButton text={text} label="Copy reply" />}
    </li>
  );
}
