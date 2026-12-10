"use client";
import { useState } from "react";
import { Boxes, ClipboardList, Compass, Layers } from "lucide-react";
import { assistant } from "@/data/assistant";
import Mark from "./Mark";

const icons = [Compass, Layers, Boxes, ClipboardList];

const greetingFor = (hour: number) => (hour < 5 ? "Hello" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");

export default function Welcome({ onAsk }: { onAsk: (text: string) => void }) {
  // The panel only renders in the browser, so this is the visitor's own time.
  const [greeting] = useState(() => greetingFor(new Date().getHours()));
  return (
    <div className="flex min-h-full flex-col justify-center py-4">
      <div className="motion-safe:animate-rise">
        <Mark className="size-12" />
        <h3 className="mt-5 font-display text-3xl font-bold tracking-tight">
          {greeting}<span className="text-lime">.</span>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">{assistant.introduction}</p>
      </div>
      <ul className="mt-7 grid gap-2 sm:grid-cols-2" aria-label="Suggested questions">
        {assistant.suggestions.map((s, i) => {
          const Icon = icons[i % icons.length];
          return (
            <li key={s} className="motion-safe:animate-rise" style={{ animationDelay: `${120 + i * 70}ms` }}>
              <button type="button" onClick={() => onAsk(s)} className="group flex h-full min-h-14 w-full items-start gap-3 rounded-2xl border border-line bg-graphite p-4 text-left text-sm leading-snug transition-[border-color,background-color,transform] duration-200 ease-precise hover:-translate-y-0.5 hover:border-lime hover:bg-elevated sm:flex-col">
                <Icon size={18} aria-hidden className="shrink-0 text-lime" />
                {s}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
