"use client";
// The entry point. The chat code is only downloaded when a visitor first asks for it.
import { useState } from "react";
import dynamic from "next/dynamic";
import { assistant } from "@/data/assistant";
import Mark from "./Mark";

const Panel = dynamic(() => import("./Panel"), { ssr: false });

export default function Assistant({ retentionDays }: { retentionDays: number | null }) {
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);
  return (
    <>
      <button
        type="button"
        data-assistant-launcher
        onClick={() => {
          setRequested(true);
          setOpen(true);
        }}
        aria-haspopup="dialog"
        // Small screens: in the header beside the menu, where it covers no content. Wider: floating.
        className="fixed right-[calc(var(--spacing-gutter)+3.5rem)] top-2.5 z-50 flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-graphite/95 px-3 font-mono text-eyebrow uppercase tracking-normal md:tracking-label text-ink backdrop-blur-md transition-colors inert:invisible hover:border-lime hover:text-lime md:bottom-6 md:right-6 md:top-auto md:z-30 md:min-h-12 md:gap-2.5 md:px-5"
      >
        <Mark className="size-4 md:size-5" />
        Ask {assistant.name}
      </button>
      {/* Stays mounted after closing, so the conversation survives moving between pages. */}
      {requested && <Panel open={open} onClose={() => setOpen(false)} retentionDays={retentionDays} />}
    </>
  );
}
