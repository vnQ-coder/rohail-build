import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ProjectBadges from "@/components/ProjectBadges";
import type { Project } from "@/types/content";

const label = "font-mono text-eyebrow uppercase tracking-eyebrow text-muted";

export default function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {projects.map((p) => (
        <li key={p.slug} className="min-w-0">
          <Link href={`/work/${p.slug}`} className="group flex h-full min-h-80 flex-col rounded-2xl border border-line bg-graphite p-6 transition-all duration-300 hover:-translate-y-1 hover:border-lime/60 hover:bg-elevated md:p-8">
            <div className="flex items-start justify-between">
              <span className="font-mono text-sm text-lime">{p.index}</span>
              <ArrowUpRight aria-hidden className="text-muted transition-colors group-hover:text-lime" />
            </div>
            <ProjectBadges project={p} className="mt-6" />
            <div className="mt-10">
              <h3 className="break-words font-display text-2xl font-bold uppercase leading-title tracking-tight lg:text-3xl xl:text-4xl">{p.title}</h3>
              <p className="mt-3 max-w-md text-muted">{p.summary}</p>
            </div>
            {p.provenance === "production" && (
              <dl className="mt-auto space-y-4 pt-8">
                <div>
                  <dt className={label}>Problem</dt>
                  <dd className="mt-1 line-clamp-3 text-sm text-ink">{p.problem}</dd>
                </div>
                <div>
                  <dt className={label}>My role</dt>
                  <dd className="mt-1 line-clamp-3 text-sm text-ink">{p.contribution}</dd>
                </div>
              </dl>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
