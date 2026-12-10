import { principles } from "@/data/site";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

export default function Philosophy() {
  return (
    <section aria-labelledby="phil-title" className="border-b border-line bg-graphite py-24 md:py-36">
      <div className="mx-auto w-full max-w-site px-gutter">
        <SectionHeading index="03" eyebrow="Engineering philosophy" title={<span id="phil-title">Principles behind every build</span>} />
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-12">
          {principles.map((p, i) => (
            <Reveal key={p.n} delay={i * 0.06} className={`bg-surface p-8 md:p-10 ${i === 0 ? "md:col-span-7" : i === 1 ? "md:col-span-5" : i === 2 ? "md:col-span-5" : "md:col-span-7"}`}>
              <p className="font-mono text-sm text-lime">{p.n}</p>
              <h3 className="mt-10 font-display text-2xl font-bold uppercase tracking-tight md:text-3xl">{p.t}</h3>
              <p className="mt-3 max-w-md text-muted">{p.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
