import { aboutFacts, site } from "@/data/site";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";

export default function AboutPreview() {
  return (
    <section aria-labelledby="about-title" className="border-b border-line bg-graphite py-24 md:py-36">
      <div className="mx-auto w-full max-w-site px-gutter">
        <SectionHeading index="05" eyebrow="About" title={<span id="about-title">Engineer first. Partner always.</span>} />
        <div className="mt-16 grid gap-12 md:grid-cols-12">
          <Reveal className="md:col-span-5">
            <p className="text-xl leading-relaxed">{site.name} is a full-stack product engineer and AI solutions architect who takes responsibility for the whole system — from the first sketch to production.</p>
            <div className="mt-8"><Button href="/about" variant="ghost">More about Rohail</Button></div>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-6 md:col-start-7">
            <ul className="divide-y divide-line border-y border-line">
              {aboutFacts.map((f) => (<li key={f} className="py-5 text-muted">{f}</li>))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
