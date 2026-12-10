import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { site } from "@/data/site";
import HeroVisual from "./HeroVisual";

const lines = [
  { text: "Complex", className: "[animation-delay:0.1s]" },
  { text: "problems.", className: "[animation-delay:0.2s]" },
  { text: "Engineered", className: "text-lime [animation-delay:0.3s]" },
  { text: "solutions.", className: "text-lime [animation-delay:0.4s]" },
];

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden border-b border-line pt-24 md:pt-28">
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-hairline)_1px,transparent_1px)] bg-size-[calc(100%/12)_100%]" aria-hidden />
      <div
        className="pointer-events-none absolute -right-32 top-24 -z-10 size-105 opacity-35 mask-[radial-gradient(closest-side,#000_55%,transparent_100%)] sm:size-140 md:right-0 md:top-10 md:size-180 md:opacity-40 lg:pointer-events-auto lg:right-[2%] lg:opacity-100"
      >
        <HeroVisual />
      </div>
      <div className="mx-auto w-full max-w-site px-gutter pb-20 md:pb-24">
        <p className="mb-4 animate-rise font-mono text-eyebrow uppercase tracking-eyebrow text-muted">{site.identity}</p>
        <div className="mb-6 flex animate-rise flex-wrap items-center gap-3">
          <Badge tone="lime">Full-Stack Product Engineer</Badge>
          <Badge>AI Solutions Architect</Badge>
        </div>
        <h1 id="hero-title" className="font-display text-hero-stack font-bold uppercase leading-hero tracking-hero">
          <span className="sr-only">{site.coreMessage}</span>
          <span aria-hidden>
            {lines.map((l) => (
              <span key={l.text} className="block overflow-hidden pb-[0.06em]">
                <span className={`block animate-line-up ${l.className}`}>{l.text}</span>
              </span>
            ))}
          </span>
        </h1>
        <p className="mt-6 max-w-xl animate-rise text-lg leading-relaxed text-muted [animation-delay:0.55s] md:text-xl">
          From complex ideas to intelligent digital products. I design and build the whole system: product interface, backend, data, cloud delivery and AI features.
        </p>
        <div className="mt-6 flex animate-rise flex-col gap-3 [animation-delay:0.65s] sm:flex-row">
          <Button href="/work">Explore Engineering Work</Button>
          <Button href="/contact" variant="ghost">Let&rsquo;s Discuss a Project</Button>
        </div>
      </div>
    </section>
  );
}
