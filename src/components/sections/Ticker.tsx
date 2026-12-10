import { ticker } from "@/data/site";

export default function Ticker() {
  const row = [...ticker, ...ticker];
  return (
    <section aria-label="Technologies" className="group overflow-hidden border-b border-line py-6">
      <div className="flex w-max animate-ticker gap-12 group-hover:[animation-play-state:paused]" aria-hidden>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-12 whitespace-nowrap font-display text-2xl font-medium uppercase tracking-tight text-muted md:text-4xl">
            {t}
            <span className="text-lime">✦</span>
          </span>
        ))}
      </div>
      <p className="sr-only">Technologies: {ticker.join(", ")}.</p>
    </section>
  );
}
