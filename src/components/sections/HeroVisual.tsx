"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function StaticFallback() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" role="img" aria-label="Abstract concentric architectural rings">
      <defs>
        <radialGradient id="g" cx="50%" cy="50%" r="50%">
          <stop offset="0" className="[stop-color:var(--color-lime)]" stopOpacity=".22" />
          <stop offset="1" className="[stop-color:var(--color-lime)]" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="190" fill="url(#g)" />
      {[60, 100, 140, 180].map((r, i) => (
        <circle key={r} cx="200" cy="200" r={r} fill="none" className={i === 1 ? "stroke-lime" : "stroke-line"} strokeWidth={i === 1 ? 1.5 : 1} strokeDasharray={i % 2 ? "2 8" : undefined} />
      ))}
      <path d="M20 200H380M200 20V380" className="stroke-line" />
    </svg>
  );
}

const subscribe = () => () => {};
const snapshot = () => {
  if (!webglOk()) return "fallback";
  return window.matchMedia("(max-width: 1023px)").matches ? "fallback" : "full";
};

export default function HeroVisual() {
  const reduce = useReducedMotion();
  const capability = useSyncExternalStore(subscribe, snapshot, () => "fallback");
  const [ready, setReady] = useState(false);
  const [degraded, setDegraded] = useState(false);
  const mode = reduce || !ready || degraded ? "fallback" : capability;

  // Defer the heavy 3D bundle until the page has loaded and the browser is idle,
  // so the headline, CTAs and LCP are never competing with three.js.
  useEffect(() => {
    let t1: number | undefined;
    let t2: number | undefined;
    const arm = () => {
      t1 = window.setTimeout(() => {
        if ("requestIdleCallback" in window) t2 = requestIdleCallback(() => setReady(true), { timeout: 4000 });
        else setReady(true);
      }, 1500);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      window.removeEventListener("load", arm);
      clearTimeout(t1);
      if (t2 && "cancelIdleCallback" in window) cancelIdleCallback(t2);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div className={`absolute inset-0 transition-opacity duration-1000 ${mode === "fallback" ? "opacity-100" : "opacity-0"}`}>
        <StaticFallback />
      </div>
      {mode !== "fallback" && (
        <div className="absolute inset-0 animate-fade-in opacity-0">
          <HeroScene onDegrade={() => setDegraded(true)} />
        </div>
      )}
    </div>
  );
}
