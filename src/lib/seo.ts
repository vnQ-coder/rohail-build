import { site } from "@/data/site";

import type { Metadata } from "next";

export const absolute = (path = "/") => new URL(path, site.url).toString();

export function pageMeta({ title, description, path = "/" }: { title: string; description: string; path?: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.brand, type: "website", locale: "en_US" },
    twitter: { card: "summary_large_image", title, description },
  };
}
