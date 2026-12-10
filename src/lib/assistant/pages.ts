// The only pages a model-written link may point to. Anything else stays plain text.
import { projects } from "../../data/projects.ts";

const names = new Map<string, string>([
  ["/about", "About"],
  ["/work", "Work"],
  ["/contact", "contact"],
  ["/privacy", "privacy"],
  ...projects.map((p): [string, string] => [`/work/${p.slug}`, p.title]),
]);

/** Reply text as it should be read aloud: no markdown marks, page links as their labels. */
export const spoken = (text: string) => text.replace(/\[[^\]\n]+\]\([^)\s]+\)/g, (piece) => pageLink(piece)?.label ?? piece).replace(/\*\*|`/g, "");

/** A markdown link to one of this site's pages, with a readable label, or null. */
export function pageLink(piece: string): { href: string; label: string } | null {
  const match = /^\[([^\]\n]+)\]\(([^)\s]+)\)$/.exec(piece);
  const name = match && names.get(match[2]);
  return name ? { href: match[2], label: match[1] === match[2] ? name : match[1] } : null;
}
