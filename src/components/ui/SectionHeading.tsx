import type { ReactNode } from "react";
import Reveal from "./Reveal";

type SectionHeadingProps = { index?: string; eyebrow: string; title: ReactNode; children?: ReactNode; as?: "h1" | "h2" | "h3"; className?: string };

export default function SectionHeading({ index, eyebrow, title, children, as: H = "h2", className = "" }: SectionHeadingProps) {
  return (
    <div className={`grid gap-6 md:grid-cols-12 ${className}`}>
      <Reveal className="md:col-span-3">
        <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted">
          {index && <span className="text-lime">{index}</span>} {index && <span aria-hidden>/</span>} {eyebrow}
        </p>
      </Reveal>
      <div className="md:col-span-9">
        <Reveal delay={0.05}>
          <H className="font-display text-display font-bold uppercase leading-display tracking-tight text-balance">{title}</H>
        </Reveal>
        {children && (
          <Reveal delay={0.12}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{children}</p>
          </Reveal>
        )}
      </div>
    </div>
  );
}
