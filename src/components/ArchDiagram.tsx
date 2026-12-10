import type { ArchNode } from "@/types/content";

export default function ArchDiagram({ nodes, compact = false }: { nodes: ArchNode[]; compact?: boolean }) {
  return (
    <figure className="rounded-xl border border-line bg-graphite p-5 md:p-8" aria-label="Architecture overview">
      <ol className={`${compact ? "" : "flex"} ${compact ? "grid grid-cols-2 gap-3" : "flex-col gap-4 md:flex-row md:items-stretch"}`}>
        {nodes.map((n, i) => (
          <li key={n.label} className="flex flex-1 items-center gap-3">
            <div className="min-w-0 flex-1 rounded-lg border border-line bg-surface p-4">
              <p className="font-mono text-micro uppercase tracking-node text-lime">0{i + 1}</p>
              <p className="mt-1 break-words font-display text-lg font-semibold">{n.label}</p>
              <p className="mt-1 text-sm text-muted">{n.note}</p>
            </div>
            {!compact && i < nodes.length - 1 && <span aria-hidden className="hidden text-lime md:block">→</span>}
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 font-mono text-micro uppercase tracking-node text-muted">Conceptual architecture</figcaption>
    </figure>
  );
}
