"use client";
import { useState } from "react";
import ProjectGrid from "@/components/ProjectGrid";
import { categoriesIn, siteLabs, siteProduction, siteProjects as projects } from "@/data/projects";
import type { Category, Project } from "@/types/content";

const sectionTitle = "font-display text-title-lg font-bold uppercase leading-title tracking-tight";

const sections = [
  { title: "Production engineering", intro: "Real products, with the problem and my role stated.", projects: siteProduction as Project[] },
  { title: "Engineering labs", intro: "Independent architecture studies. They are not client engagements and make no claims about results.", projects: siteLabs as Project[] },
];

export default function WorkList() {
  const [chosen, setChosen] = useState<"All" | Category>("All");
  const filters = ["All" as const, ...categoriesIn(projects)];
  const matching = (list: Project[]) => (chosen === "All" ? list : list.filter((p) => p.categories.includes(chosen)));
  const total = matching(projects).length;
  return (
    <>
      <div role="group" aria-label="Filter work by category" className="flex flex-wrap gap-2">
        {filters.map((c) => {
          const count = c === "All" ? projects.length : projects.filter((p) => p.categories.includes(c)).length;
          return (
            <button key={c} type="button" aria-pressed={chosen === c} onClick={() => setChosen(c)} className={`flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm transition-colors ${chosen === c ? "border-lime bg-lime text-obsidian" : "border-line text-muted hover:border-lime hover:text-lime"}`}>
              {c} <span className="font-mono text-xs">{count}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status">{`${total} ${total === 1 ? "project" : "projects"} shown`}</p>
      {/* A section appears only when it has something to show. */}
      {sections.map((s) => {
        const list = matching(s.projects);
        return list.length > 0 ? (
          <div key={s.title} className="mt-16">
            <h2 className={sectionTitle}>{s.title}</h2>
            <p className="mb-10 mt-4 max-w-2xl text-muted">{s.intro}</p>
            <ProjectGrid projects={list} />
          </div>
        ) : null;
      })}
    </>
  );
}
