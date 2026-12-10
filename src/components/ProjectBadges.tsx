import Badge from "@/components/ui/Badge";
import type { Project } from "@/types/content";

/** What kind of work it was, then whether it is real work or a study. */
export default function ProjectBadges({ project: p, className = "" }: { project: Project; className?: string }) {
  return (
    <div className={`flex flex-col items-start gap-2 ${className}`}>
      <ul className="flex flex-wrap gap-2" aria-label="Categories">
        {p.categories.map((c) => (
          <li key={c} className="flex"><Badge>{c}</Badge></li>
        ))}
      </ul>
      {p.provenance === "production" && p.draft && <Badge tone="danger">Draft · not published</Badge>}
      <Badge tone="lime">{p.provenance === "production" ? `${p.engagement} · ${p.status}` : p.status}</Badge>
    </div>
  );
}
