import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { projects } from "@/data/projects";
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/about", "/work", "/contact", "/privacy"].map((p) => ({ url: `${site.url}${p}`, lastModified: now, priority: p === "" ? 1 : 0.8 }));
  const work = projects.map((p) => ({ url: `${site.url}/work/${p.slug}`, lastModified: now, priority: 0.7 }));
  return [...pages, ...work];
}
