"use client";
import { useState, useId } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { expertise } from "@/data/expertise";
import { getProject } from "@/data/projects";

export default function ExpertiseExplorer() {
  const [open, setOpen] = useState<string | null>(expertise[0].id);
  const uid = useId();
  return (
    <ul className="border-t border-line">
      {expertise.map((e, i) => {
        const isOpen = open === e.id;
        const panel = `${uid}-${e.id}`;
        return (
          <li key={e.id} className={`border-b border-line transition-colors ${isOpen ? "bg-graphite" : ""}`}>
            <h3>
              <button id={`${panel}-btn`} type="button" aria-expanded={isOpen} aria-controls={panel} onClick={() => setOpen(isOpen ? null : e.id)} className="flex min-h-20 w-full items-center gap-3 px-3 py-6 text-left sm:gap-4 sm:px-5 md:gap-8 md:px-6">
                <span className="w-8 font-mono text-sm text-lime md:w-12">0{i + 1}</span>
                <span className={`flex-1 font-display text-xl font-semibold uppercase leading-tight tracking-tight transition-colors sm:text-2xl md:text-4xl ${isOpen ? "text-lime" : "hover:text-lime"}`}>{e.title}</span>
                <Plus aria-hidden className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-45 text-lime" : ""}`} />
              </button>
            </h3>
            <div id={panel} role="region" aria-labelledby={`${panel}-btn`} hidden={!isOpen} className="px-3 pb-10 sm:px-5 md:pl-26 md:pr-6">
              <div className="grid gap-8 md:grid-cols-12">
                <div className="md:col-span-5">
                  <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-3">Business value</p>
                  <p className="text-lg leading-relaxed">{e.value}</p>
                </div>
                <div className="md:col-span-4">
                  <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-3">Capabilities</p>
                  <ul className="space-y-2 text-muted">
                    {e.capabilities.map((c) => (<li key={c} className="flex gap-2"><span className="text-lime" aria-hidden>—</span>{c}</li>))}
                  </ul>
                </div>
                <div className="md:col-span-3">
                  <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-3">Implementation scope</p>
                  <p className="text-muted">{e.scope}</p>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-1">
                <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted">Explored in</p>
                {e.studies.map((slug) => {
                  const study = getProject(slug);
                  return study ? (
                    <Link key={slug} href={`/work/${slug}`} className="inline-block py-2 text-sm underline decoration-line underline-offset-4 hover:text-lime hover:decoration-lime">{study.title}</Link>
                  ) : null;
                })}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
