import type { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import TrustStrip from "@/components/sections/TrustStrip";
import Ticker from "@/components/sections/Ticker";
import SelectedProjects from "@/components/sections/SelectedProjects";
import Expertise from "@/components/sections/Expertise";
import Philosophy from "@/components/sections/Philosophy";
import Ecosystem from "@/components/sections/Ecosystem";
import AboutPreview from "@/components/sections/AboutPreview";
import Process from "@/components/sections/Process";
import ContactCta from "@/components/sections/ContactCta";
import { pageMeta } from "@/lib/seo";
import { site } from "@/data/site";

export const metadata: Metadata = pageMeta({ title: `${site.brand} — ${site.title}`, description: site.description, path: "/" });
// layout title template would double the brand; override:
metadata.title = { absolute: `${site.brand} — ${site.title}` };

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Ticker />
      <SelectedProjects />
      <Expertise />
      <Philosophy />
      <Ecosystem />
      <AboutPreview />
      <Process />
      <ContactCta />
    </>
  );
}
