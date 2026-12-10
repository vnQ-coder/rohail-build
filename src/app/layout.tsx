import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Space_Grotesk, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import Assistant from "@/components/assistant/Assistant";
import { readConfig } from "@/lib/ai/config";
import { site } from "@/data/site";
import { absolute } from "@/lib/seo";
import { colors } from "@/theme/tokens";

const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.brand} — ${site.title}`, template: `%s — ${site.brand}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { title: `${site.brand} — ${site.title}`, description: site.description, url: "/", siteName: site.brand, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title: `${site.brand} — ${site.title}`, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: colors.obsidian, colorScheme: "dark" };

// Pages are static, so this is read at build time. The endpoint checks the flag on every request.
const config = readConfig(process.env);
const retentionDays = config.databaseUrl || config.localDbDir ? config.retentionDays : null;

const sameAs = Object.values(site.social).filter(Boolean);
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Person", "@id": absolute("/#person"), name: site.name, jobTitle: site.title, url: absolute("/"), description: site.description, ...(sameAs.length ? { sameAs } : {}) },
    { "@type": "WebSite", "@id": absolute("/#website"), name: site.brand, url: absolute("/"), publisher: { "@id": absolute("/#person") } },
    { "@type": "CollectionPage", name: `${site.brand} portfolio`, url: absolute("/work"), about: { "@id": absolute("/#person") } },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${space.variable} ${geist.variable} ${mono.variable} bg-obsidian scheme-dark`}>
      <body className="min-h-screen overflow-x-clip bg-obsidian font-sans text-ink antialiased selection:bg-lime selection:text-obsidian">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-60 focus:rounded focus:bg-lime focus:px-4 focus:py-2 focus:text-obsidian">Skip to content</a>
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        {config.enabled && (
          <>
            {/* Room for the launcher so it never covers the end of the page. */}
            <div aria-hidden className="hidden h-20 bg-graphite md:block" />
            <Assistant retentionDays={retentionDays} />
          </>
        )}
        <JsonLd data={graph} />
      </body>
    </html>
  );
}
