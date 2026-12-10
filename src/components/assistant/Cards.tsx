"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { BRIEF_FIELDS, briefText, isLocalPath, proposalText } from "@/lib/assistant/messages";
import type { BriefOutput, Card, InquiryOutput, ProjectsOutput, ProposalOutput } from "@/lib/assistant/types";
import CopyButton, { action } from "./CopyButton";

type Navigate = { onNavigate: () => void };

function Frame({ badge, title, notice, children }: { badge: string; title: string; notice: string; children: ReactNode }) {
  return (
    <section aria-label={`${badge}: ${title}`} className="rounded-2xl border border-line bg-graphite p-4">
      <Badge tone="lime">{badge}</Badge>
      <h3 className="mt-3 break-words font-display text-lg font-semibold leading-title">{title}</h3>
      <p className="mt-2 text-xs leading-relaxed text-muted">{notice}</p>
      {children}
    </section>
  );
}

const heading = "mt-4 font-mono text-micro uppercase tracking-node text-muted";

function Items({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <>
      <h4 className={heading}>{title}</h4>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-ink/90 marker:text-lime">
        {items.map((item, i) => <li key={i} className="break-words">{item}</li>)}
      </ul>
    </>
  );
}

function Value({ title, value }: { title: string; value: string }) {
  return (
    <>
      <h4 className={heading}>{title}</h4>
      <p className="mt-1.5 break-words text-sm text-ink/90">{value}</p>
    </>
  );
}

function Projects({ data, onNavigate }: { data: ProjectsOutput } & Navigate) {
  if (!data.matches.length) return <p className="rounded-lg border border-line p-3 text-sm text-muted">No portfolio project documents that.</p>;
  return (
    <ul className="space-y-3" aria-label="Matching projects">
      {data.matches.filter((p) => isLocalPath(p.url)).map((p) => (
        <li key={p.slug}>
          <Link href={p.url} onClick={onNavigate} className="group block rounded-2xl border border-line bg-graphite p-4 transition-colors hover:border-lime hover:bg-elevated">
            <Badge>{p.provenance === "lab" ? "Concept study" : "Production"}</Badge>
            <span className="mt-3 flex items-start justify-between gap-3">
              <span className="break-words font-display text-base font-semibold leading-title">{p.title}</span>
              <ArrowUpRight size={16} aria-hidden className="shrink-0 text-lime" />
            </span>
            <span className="mt-2 block text-sm text-muted">{p.summary}</span>
            <span className="mt-3 block font-mono text-micro uppercase tracking-node text-muted">{p.technologies.join(" · ")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Proposal({ data: p }: { data: ProposalOutput }) {
  return (
    <Frame badge="Hypothetical proposal" title={p.title} notice={p.notice}>
      <Items title="Requirements" items={p.requirements} />
      <Items title="Assumptions" items={p.assumptions} />
      <Items title="Components" items={p.components.map((c) => `${c.name}: ${c.responsibility}`)} />
      <Items title="Technology choices" items={p.technologyChoices.map((c) => `${c.choice}: ${c.reason}`)} />
      <Items title="Trade-offs" items={p.tradeoffs} />
      <Items title="Risks" items={p.risks} />
      <Items title="Scalability" items={p.scalability} />
      <Items title="Security" items={p.security} />
      <Items title="Open questions" items={p.openQuestions} />
      <div className="mt-3"><CopyButton text={proposalText(p)} label="Copy proposal" /></div>
    </Frame>
  );
}

function Brief({ data, onNavigate }: { data: BriefOutput } & Navigate) {
  return (
    <Frame badge="Preliminary brief" title="Project discovery" notice={data.notice}>
      {BRIEF_FIELDS.map(([key, title]) => {
        const value = data[key];
        return Array.isArray(value) ? <Items key={key} title={title} items={value} /> : <Value key={key} title={title} value={String(value)} />;
      })}
      <div className="mt-3 flex flex-wrap items-center gap-x-6">
        <CopyButton text={briefText(data)} label="Copy brief" />
        <Link href="/contact" onClick={onNavigate} className={action}>Contact Rohail <ArrowUpRight size={14} aria-hidden /></Link>
      </div>
    </Frame>
  );
}

function Inquiry({ data, onReview }: { data: InquiryOutput; onReview: (draft: InquiryOutput["draft"]) => void }) {
  const { draft } = data;
  return (
    <Frame badge="Draft, not sent" title="Project inquiry" notice={data.notice}>
      <Value title="Project type" value={draft.projectType} />
      {draft.company && <Value title="Company" value={draft.company} />}
      {draft.budget && <Value title="Budget" value={draft.budget} />}
      {draft.timeline && <Value title="Timeline" value={draft.timeline} />}
      <Value title="Message" value={draft.message} />
      <Button type="button" onClick={() => onReview(draft)} className="mt-4 w-full">Review in contact form</Button>
    </Frame>
  );
}

export default function ToolCard({ card, onNavigate, onReview }: { card: Card; onReview: (draft: InquiryOutput["draft"]) => void } & Navigate) {
  switch (card.tool) {
    case "findProjects":
      return <Projects data={card.data} onNavigate={onNavigate} />;
    case "proposeArchitecture":
      return <Proposal data={card.data} />;
    case "createDiscoveryBrief":
      return <Brief data={card.data} onNavigate={onNavigate} />;
    case "prepareInquiry":
      return <Inquiry data={card.data} onReview={onReview} />;
  }
}
