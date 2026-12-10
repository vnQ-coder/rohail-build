"use client";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

// Scroll-reveal wrapper. The server renders the hidden starting state, so the reduced-motion
// branch must actively animate to visible (duration 0) — simply dropping the props would leave
// the already-applied `opacity: 0` in place after hydration.
// Without JavaScript nothing would ever animate in, so force the final state.
const noScript = "[@media(scripting:none)]:opacity-100! [@media(scripting:none)]:transform-none!";

type RevealProps = { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" };

export default function Reveal({ children, delay = 0, y = 28, className = "", as = "div" }: RevealProps) {
  const reduce = useReducedMotion();
  const Tag = (as === "li" ? motion.li : motion.div) as typeof motion.div;
  return (
    <Tag
      className={`${noScript} ${className}`}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      animate={reduce ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
