import { ecosystem, site } from "@/data/site";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

export default function Ecosystem() {
  return (
    <section aria-labelledby="eco-title" className="border-b border-line py-24 md:py-36">
      <div className="mx-auto w-full max-w-site px-gutter">
        <SectionHeading index="04" eyebrow="Technical ecosystem" title={<span id="eco-title" className="scroll-mt-28">{site.statement}</span>}>
          A complete product spans more than code. These are the layers I design and build together so they fit.
        </SectionHeading>
        <div className="mt-16 space-y-3">
          {ecosystem.map((l, i) => (
            <Reveal key={l.layer} delay={i * 0.05}>
              <div className="grid items-center gap-4 rounded-xl border border-line bg-graphite p-5 md:grid-cols-12 md:p-6">
                <p className="font-display text-xl font-semibold uppercase md:col-span-3"><span className="mr-3 font-mono text-sm text-lime">0{i + 1}</span>{l.layer}</p>
                <ul className="flex flex-wrap gap-2 md:col-span-9">
                  {l.items.map((it) => (
                    <li key={it} className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm text-muted">{it}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
