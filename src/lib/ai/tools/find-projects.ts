// Project explorer. Cards are built from src/data, so every link points at a real page.
import { tool } from "ai";
import { z } from "zod";
import { categoryOrder, getProject, projects } from "../../../data/projects.ts";
import type { Category, Project } from "../../../types/content.ts";
import { documents, projectLabel } from "../knowledge/documents.ts";
import { createKnowledgeStore, subjectTerms } from "../knowledge/search.ts";
import { line } from "./shared.ts";

const projectStore = createKnowledgeStore(documents.filter((d) => d.url.startsWith("/work/")));

const card = (p: Project) => ({
  slug: p.slug,
  url: `/work/${p.slug}`,
  title: p.title,
  category: p.categories.join(" · "),
  provenance: p.provenance,
  label: projectLabel(p),
  summary: p.summary,
  technologies: p.stack.map(([name]) => name),
});

export async function matchProjects({ query, category }: { query?: string; category?: Category }) {
  let found: Project[] = projects;
  // A query with no subject ("show me your projects") lists everything.
  if (query && subjectTerms(query).length) {
    const result = await projectStore.search({ question: query });
    const slugs = [...new Set(result.passages.map((p) => p.url.replace("/work/", "")))];
    found = slugs.flatMap((s) => getProject(s) ?? []);
  }
  const matches = found.filter((p) => !category || p.categories.includes(category)).slice(0, 4).map(card);
  return { matches, ...(matches.length ? {} : { note: "No portfolio project documents this. Do not suggest that one does." }) };
}

export const findProjects = tool({
  description: "Find portfolio projects by subject or category. The visitor sees the results as cards with links.",
  inputSchema: z.object({
    query: line(300).optional().describe("Subject keywords, for example 'queue scalability'"),
    category: z.enum(categoryOrder).optional(),
  }),
  strict: false,
  execute: matchProjects,
});
