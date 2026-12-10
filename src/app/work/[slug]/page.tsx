import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { siteProjects, getSiteProject, getRelated } from "@/data/projects";
import ArchDiagram from "@/components/ArchDiagram";
import ProjectBadges from "@/components/ProjectBadges";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import ContactCta from "@/components/sections/ContactCta";
import JsonLd from "@/components/JsonLd";
import { pageMeta, absolute } from "@/lib/seo";
import type { Note } from "@/types/content";

export const dynamicParams = false;
export const generateStaticParams = () => siteProjects.map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getSiteProject(slug);
  if (!p) return {};
  return pageMeta({ title: p.title, description: p.summary, path: `/work/${p.slug}` });
}

type Chapter = { id: string; label: string; body: ReactNode };

const lead = (text: string) => <p className="text-xl leading-snug md:text-2xl">{text}</p>;

const bullets = (items: string[]) => (
  <ul className="divide-y divide-line border-y border-line">
    {items.map((item, i) => (
      <li key={item} className="flex gap-6 py-5"><span className="font-mono text-sm text-lime">{String(i + 1).padStart(2, "0")}</span><span className="text-lg">{item}</span></li>
    ))}
  </ul>
);

const rows = (items: Note[]) => (
  <dl className="divide-y divide-line border-y border-line">
    {items.map(([term, detail]) => (
      <div key={term} className="grid gap-2 py-5 sm:grid-cols-5 sm:gap-6">
        <dt className="font-display text-lg font-semibold uppercase leading-tight sm:col-span-2">{term}</dt>
        <dd className="text-muted sm:col-span-3">{detail}</dd>
      </div>
    ))}
  </dl>
);

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const p = getSiteProject(slug);
  if (!p) notFound();
  const related = getRelated(slug);
  const isLab = p.provenance === "lab";

  // A chapter appears only when there is verified content for it.
  const chapter = (id: string, label: string, body: ReactNode): Chapter[] => (body ? [{ id, label, body }] : []);
  const production = p.provenance === "production" ? p : undefined;
  const chapters: Chapter[] = [
    ...chapter("problem", "The problem", lead(p.problem)),
    ...chapter("context", isLab ? "Business context (scenario)" : "Business context", p.context && lead(p.context)),
    ...chapter("contribution", "My role", production && lead(production.contribution)),
    ...chapter("delivered", "What was delivered", production?.delivered.length && bullets(production.delivered)),
    ...chapter("challenge", "Engineering challenge", p.challenge && lead(p.challenge)),
    ...chapter("architecture", "Architecture", p.architecture?.length && <Reveal><ArchDiagram nodes={p.architecture} compact /></Reveal>),
    ...chapter("technology", "Technology choices", p.stack.length && rows(p.stack)),
    ...chapter("implementation", "Implementation approach", p.approach?.length && bullets(p.approach)),
    ...chapter("decisions", "Key decisions", p.decisions?.length && rows(p.decisions)),
    ...chapter("tradeoffs", "Trade-offs", p.tradeoffs?.length && rows(p.tradeoffs)),
    ...chapter("safeguards", "Security and reliability", p.safeguards?.length && bullets(p.safeguards)),
    ...chapter("results", "Reported results", p.results?.length && <>{bullets(p.results)}<p className="mt-4 text-sm text-muted">These figures are my own account of the work. They have not been independently verified.</p></>),
    ...chapter("lessons", "What I learned", p.lessons?.length && bullets(p.lessons)),
  ];
  const facts: Note[] = production
    ? [["Type", production.engagement], ["Year", production.year], ["Status", production.status], ...(production.team ? ([["Team", production.team]] as Note[]) : [])]
    : [];

  return (
    <>
      <article>
        <header className="border-b border-line pb-20 pt-32 md:pt-44">
          <div className="mx-auto w-full max-w-site px-gutter">
            <Link href="/work" className="mb-6 inline-flex items-center gap-2 py-2 text-sm text-muted hover:text-lime"><ArrowLeft size={16} aria-hidden /> All work</Link>
            <ProjectBadges project={p} className="mb-6" />
            <h1 className="max-w-5xl font-display text-display font-bold uppercase leading-display tracking-tight text-balance">{p.title}</h1>
            <p className="mt-8 max-w-2xl text-xl text-muted">{p.summary}</p>
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Technology">
              {p.stack.map(([name]) => (<li key={name} className="rounded-full border border-line px-4 py-1.5 text-sm text-muted">{name}</li>))}
            </ul>
            {facts.length > 0 && (
              <dl className="mt-10 grid max-w-3xl gap-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
                {facts.map(([term, detail]) => (
                  <div key={term}>
                    <dt className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted">{term}</dt>
                    <dd className="mt-2">{detail}</dd>
                  </div>
                ))}
              </dl>
            )}
            {production?.links && (
              <ul className="mt-8 flex flex-wrap gap-x-6" aria-label="Project links">
                {production.links.map((link) => (
                  <li key={link.url}><a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-2 text-sm underline decoration-lime underline-offset-4 hover:text-lime">{link.label} <ArrowUpRight size={16} aria-hidden /></a></li>
                ))}
              </ul>
            )}
            {production?.draft && <p role="note" className="mt-8 max-w-2xl rounded-lg border border-danger/40 bg-danger/10 p-4 text-sm text-danger-soft">Draft, visible only on this computer. It is not in the published site or in the assistant until you confirm it.</p>}
            {isLab && <p className="mt-8 max-w-2xl font-mono text-xs leading-relaxed text-muted">A conceptual study describing how this system would be designed. No client, result or metric is claimed.</p>}
          </div>
        </header>

        {chapters.map((c, i) => (
          <section key={c.id} className="border-b border-line py-14 odd:bg-graphite md:py-20" aria-labelledby={c.id}>
            <div className="mx-auto grid w-full max-w-site gap-8 px-gutter md:grid-cols-12">
              <h2 id={c.id} className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted md:col-span-3">
                <span className="text-lime">{String(i + 1).padStart(2, "0")}</span> / {c.label}
              </h2>
              <div className="min-w-0 md:col-span-8">{c.body}</div>
            </div>
          </section>
        ))}

        <section className="py-20 md:py-28" aria-labelledby="related">
          <div className="mx-auto w-full max-w-site px-gutter">
            <div className="mb-16 flex flex-col items-start gap-5 rounded-2xl border border-line bg-surface p-8 md:flex-row md:items-center md:justify-between">
              <p className="max-w-xl text-lg">Facing a similar problem? Bring the constraints and we can work through the design.</p>
              <Button href="/contact">Discuss a similar system</Button>
            </div>
            <h2 id="related" className="mb-10 font-mono text-eyebrow uppercase tracking-eyebrow text-muted">Related</h2>
            <ul className="grid gap-6 md:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/work/${r.slug}`} className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-graphite p-8 transition hover:border-lime/60 hover:bg-elevated">
                    <ArrowUpRight aria-hidden className="mb-12 self-end text-muted group-hover:text-lime" />
                    <div>
                      <p className="font-mono text-sm text-lime">{r.index}</p>
                      <h3 className="mt-2 font-display text-2xl font-bold uppercase leading-tight">{r.title}</h3>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </article>
      <ContactCta />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.summary, url: absolute(`/work/${p.slug}`), genre: p.categories.join(", "), keywords: p.stack.map(([name]) => name).join(", ") }} />
    </>
  );
}
