import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { siteLabs, siteProduction } from "@/data/projects";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import ProjectBadges from "@/components/ProjectBadges";
import Button from "@/components/ui/Button";
import ArchDiagram from "@/components/ArchDiagram";

// Real work leads; studies fill the remaining places.
const featured = [...siteProduction, ...siteLabs].slice(0, 4);
const hasProduction = siteProduction.length > 0;

export default function SelectedProjects() {
  return (
    <section aria-labelledby="work-title" className="border-b border-line py-24 md:py-36">
      <div className="mx-auto w-full max-w-site px-gutter">
        <SectionHeading index="01" eyebrow={hasProduction ? "Selected work" : "Engineering labs"} title={<span id="work-title">{hasProduction ? "Systems I have built" : "Systems I design"}</span>}>
          {hasProduction ? "Products I have worked on, with my role stated. Architecture studies are marked as concepts." : "Architecture studies showing how I approach product problems. Each is marked as a concept, with no invented clients or results."}
        </SectionHeading>
        <ul className="mt-16 divide-y divide-line border-y border-line">
          {featured.map((p, i) => (
            <li key={p.slug}>
              <Reveal>
                <Link href={`/work/${p.slug}`} className="group grid gap-6 py-10 md:grid-cols-12 md:items-center md:gap-8 md:py-14">
                  <span className="font-mono text-sm text-lime md:col-span-1">{p.index}</span>
                  <div className={`md:col-span-11 ${i % 2 ? "lg:order-3 lg:col-span-5" : "lg:col-span-6"}`}>
                    <ProjectBadges project={p} className="mb-4" />
                    <h3 className="font-display text-3xl font-bold uppercase leading-none tracking-tight transition-colors group-hover:text-lime md:text-5xl">{p.title}</h3>
                    <p className="mt-4 max-w-lg text-muted">{p.summary}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm text-ink">
                      View case study <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </div>
                  <div className={`hidden lg:block ${i % 2 ? "lg:order-2 lg:col-span-6" : "lg:col-span-5"}`}>
                    {p.architecture && <ArchDiagram nodes={p.architecture} compact />}
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-12"><Button href="/work" variant="ghost">All engineering work</Button></div>
      </div>
    </section>
  );
}
