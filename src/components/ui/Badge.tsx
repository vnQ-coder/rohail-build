import type { ReactNode } from "react";

const tones = {
  default: "border-line text-muted",
  lime: "border-lime/40 text-lime",
  success: "border-success/40 text-success",
  danger: "border-danger/60 text-danger-soft",
};

type BadgeProps = { children: ReactNode; tone?: keyof typeof tones; className?: string };

export default function Badge({ children, tone = "default", className = "" }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-badge uppercase tracking-label ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
