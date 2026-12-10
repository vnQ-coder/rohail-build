import { engagementSteps } from "@/data/site";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

export default function Process() {
  return (
    <section aria-labelledby="proc-title" className="border-b border-line py-24 md:py-36">
      <div className="mx-auto w-full max-w-site px-gutter">
        <SectionHeading index="06" eyebrow="Engagement process" title={<span id="proc-title" className="scroll-mt-28">How we work together</span>} />
        <ol className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {engagementSteps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.05} className={`bg-surface p-7 xl:min-h-72 ${i === engagementSteps.length - 1 ? "sm:max-md:col-span-2 md:max-xl:col-span-2" : ""}`}>
              <p className="font-mono text-sm text-lime">{s.n}</p>
              <h3 className="mt-8 font-display text-2xl font-bold uppercase tracking-tight xl:mt-20">{s.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.d}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
