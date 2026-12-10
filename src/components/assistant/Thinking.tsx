"use client";
import { useEffect, useState } from "react";
import Mark from "./Mark";

// Only ways of saying "waiting for the model": nothing here claims a step that is not happening.
// Real steps arrive through `label`.
const WAITING = ["Thinking", "Considering your question", "Working it through", "Still thinking"];

export default function Thinking({ label }: { label?: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const text = label ?? WAITING[Math.min(Math.floor(seconds / 4), WAITING.length - 1)];
  return (
    <p aria-hidden className="mt-5 flex items-center gap-3 motion-safe:animate-appear">
      <Mark busy className="size-6" />
      <span className="bg-linear-to-r from-muted via-ink to-muted bg-size-[200%_100%] bg-clip-text text-sm text-transparent motion-safe:animate-shimmer motion-reduce:text-muted">
        {text}…
      </span>
      {seconds >= 3 && <span className="font-mono text-micro text-muted">{seconds}s</span>}
    </p>
  );
}
