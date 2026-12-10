"use client";
import type { MouseEvent } from "react";

// Smooth only for this explicit user action (never for route changes / history restoration).
// Remains a real #main link, so it still works without JavaScript.
export default function BackToTop({ className = "" }: { className?: string }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };
  return (
    <a href="#main" onClick={onClick} className={className}>
      Back to top ↑
    </a>
  );
}
