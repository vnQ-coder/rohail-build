// A small formatter for model replies. It builds elements only: no HTML from the model is ever
// parsed, and the only links are to this site's own known pages.
import Link from "next/link";
import type { ReactNode } from "react";
import { pageLink } from "@/lib/assistant/pages";

const inline = (text: string, onNavigate?: () => void): ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]\n]+\]\([^)\s]+\))/g).map((piece, i) => {
    const link = pageLink(piece);
    if (link) return <Link key={i} href={link.href} onClick={onNavigate} className="text-ink underline decoration-lime underline-offset-4 hover:text-lime">{link.label}</Link>;
    if (piece.startsWith("**") && piece.endsWith("**") && piece.length > 4) return <strong key={i} className="font-semibold text-ink">{piece.slice(2, -2)}</strong>;
    if (piece.startsWith("`") && piece.endsWith("`") && piece.length > 2) return <code key={i} className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em] text-ink">{piece.slice(1, -1)}</code>;
    return piece;
  });

type Block = { type: "p" | "h" | "ul" | "ol" | "pre"; lines: string[] };

function parse(text: string): Block[] {
  const blocks: Block[] = [];
  let code: string[] | null = null;
  let open: Block | null = null;
  for (const raw of text.split("\n")) {
    if (raw.trimStart().startsWith("```")) {
      if (code) blocks.push({ type: "pre", lines: code });
      code = code ? null : [];
      open = null;
      continue;
    }
    if (code) {
      code.push(raw);
      continue;
    }
    const line = raw.trim();
    if (!line) {
      open = null;
      continue;
    }
    const item = /^(?:([-*])|\d+[.)])\s+(.*)$/.exec(line);
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    const type: Block["type"] = item ? (item[1] ? "ul" : "ol") : heading ? "h" : "p";
    const value = item ? item[2] : heading ? heading[1] : line;
    if (open && open.type === type && type !== "h") open.lines.push(value);
    else blocks.push((open = { type, lines: [value] }));
  }
  // A fence still streaming.
  if (code) blocks.push({ type: "pre", lines: code });
  return blocks;
}

const caret = "[&>:last-child]:after:ml-0.5 [&>:last-child]:after:text-lime [&>:last-child]:after:content-['▍'] motion-safe:[&>:last-child]:after:animate-pulse";

export default function RichText({ text, writing = false, onNavigate }: { text: string; writing?: boolean; onNavigate?: () => void }) {
  return (
    <div className={`space-y-3 break-words text-[0.95rem] leading-7 text-ink/90 ${writing ? caret : ""}`}>
      {parse(text).map((b, i) => {
        if (b.type === "pre") return <pre key={i} tabIndex={0} className="overflow-x-auto rounded-lg border border-line bg-graphite p-3 font-mono text-xs">{b.lines.join("\n")}</pre>;
        if (b.type === "h") return <p key={i} className="font-display text-base font-semibold text-ink">{inline(b.lines[0], onNavigate)}</p>;
        if (b.type === "p") return <p key={i}>{inline(b.lines.join(" "), onNavigate)}</p>;
        const List = b.type;
        return (
          <List key={i} className={`space-y-1.5 pl-5 marker:text-lime ${b.type === "ul" ? "list-disc" : "list-decimal"}`}>
            {b.lines.map((l, j) => <li key={j}>{inline(l, onNavigate)}</li>)}
          </List>
        );
      })}
    </div>
  );
}
