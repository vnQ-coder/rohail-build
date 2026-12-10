import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import ContactCta from "@/components/sections/ContactCta";
import JsonLd from "@/components/JsonLd";
import { pageMeta, absolute } from "@/lib/seo";
import { site, aboutFacts, education, experience, principles, recognition } from "@/data/site";
import { expertise } from "@/data/expertise";

export const metadata = pageMeta({
  title: "About",
  description: `${site.name} — ${site.title}. Engineering capabilities, principles and how the work is labelled.`,
  path: "/about",
});

export default function About() {
  const socials = Object.entries(site.social).filter(([, v]) => v);
  return (
    <>
      <section className="border-b border-line pb-24 pt-36 md:pt-48">
        <div className="mx-auto w-full max-w-site px-gutter">
          <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-8">About</p>
          <h1 className="font-display text-hero font-bold uppercase leading-hero tracking-hero">
            I take <span className="text-lime">ownership</span>{" "}<br />of the whole system.
          </h1>
          <div className="mt-14 grid gap-12 md:grid-cols-12">
            <div className="space-y-6 text-xl leading-relaxed md:col-span-6">
              <p>I&rsquo;m {site.name}, a full-stack product engineer and AI solutions architect. I design and build software end to end: interface, API, data, cloud delivery and the AI features that tie them together.</p>
              <p className="text-muted">I work directly with founders and technical teams who want one accountable engineer rather than a chain of handoffs.</p>
              {socials.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {socials.map(([k, v]) => (
                    <Button key={k} href={v} variant="ghost" target="_blank" rel="noopener noreferrer" className="capitalize">{k}</Button>
                  ))}
                </div>
              )}
            </div>
            <ul className="divide-y divide-line border-y border-line md:col-span-5 md:col-start-8">
              {aboutFacts.map((f) => (<li key={f} className="py-5 text-muted">{f}</li>))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="strengths" className="border-b border-line bg-graphite py-24 md:py-32">
        <div className="mx-auto w-full max-w-site px-gutter">
          <SectionHeading index="01" eyebrow="Technical strengths" title={<span id="strengths" className="scroll-mt-28">Engineering capabilities</span>} />
          <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {expertise.map((e, i) => (
              <Reveal as="li" key={e.id} delay={(i % 4) * 0.05} className="bg-surface p-6">
                <p className="font-mono text-sm text-lime">0{i + 1}</p>
                <p className="mt-6 font-display text-lg font-semibold uppercase leading-tight">{e.title}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="philosophy" className="border-b border-line py-24 md:py-32">
        <div className="mx-auto w-full max-w-site px-gutter">
          <SectionHeading index="02" eyebrow="Philosophy" title={<span id="philosophy" className="scroll-mt-28">How I think about engineering</span>} />
          <dl className="mt-14 divide-y divide-line border-y border-line">
            {principles.map((p) => (
              <div key={p.n} className="grid gap-4 py-8 md:grid-cols-12">
                <dt className="font-display text-2xl font-bold uppercase md:col-span-5"><span className="mr-3 font-mono text-sm text-lime">{p.n}</span>{p.t}</dt>
                <dd className="text-muted md:col-span-6 md:col-start-7">{p.d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {experience.length > 0 && (
        <section aria-labelledby="exp-bg" className="border-b border-line bg-graphite py-24 md:py-32">
          <div className="mx-auto w-full max-w-site px-gutter">
            <SectionHeading index="03" eyebrow="Experience" title={<span id="exp-bg">Background</span>} />
            <ol className="mt-14 divide-y divide-line border-y border-line">
              {experience.map((e) => (
                <li key={`${e.organisation}-${e.period}`} className="grid gap-4 py-8 md:grid-cols-12">
                  <p className="font-mono text-sm text-lime md:col-span-3">{e.period}</p>
                  <div className="md:col-span-9">
                    <h3 className="font-display text-2xl font-bold uppercase">{e.role}, {e.organisation}</h3>
                    <p className="mt-3 max-w-2xl text-muted">{e.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
            <dl className="mt-12 grid gap-x-10 gap-y-6 md:grid-cols-12">
              <dt className="font-mono text-sm uppercase tracking-label text-muted md:col-span-3">Education</dt>
              <dd className="space-y-3 md:col-span-9">
                {education.map((e) => <p key={e.title}>{e.title}, {e.place} <span className="text-muted">({e.period})</span></p>)}
              </dd>
              <dt className="font-mono text-sm uppercase tracking-label text-muted md:col-span-3">Recognition</dt>
              <dd className="space-y-3 md:col-span-9">{recognition.map((r) => <p key={r}>{r}</p>)}</dd>
            </dl>
          </div>
        </section>
      )}
      <ContactCta />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: { "@type": "Person", name: site.name, jobTitle: site.title, url: absolute("/about") } }} />
    </>
  );
}
