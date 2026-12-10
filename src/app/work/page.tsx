import WorkList from "@/components/WorkList";
import ContactCta from "@/components/sections/ContactCta";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Engineering Work",
  description: "Engineering labs: architecture studies in multi-tenant platforms, high-volume backends, realtime systems and AI automation, with trade-offs explained.",
  path: "/work",
});

export default function Work() {
  return (
    <>
      <section className="border-b border-line pb-24 pt-36 md:pt-48">
        <div className="mx-auto w-full max-w-site px-gutter">
          <p className="mb-8 font-mono text-eyebrow uppercase tracking-eyebrow text-muted">Engineering work</p>
          <h1 className="font-display text-hero font-bold uppercase leading-hero tracking-hero">Systems, <span className="text-lime">designed.</span></h1>
          <p className="mt-8 max-w-2xl text-lg text-muted">How I approach hard product problems: the context, the architecture, the decisions and what each one costs.</p>

          <div className="mt-16">
            <WorkList />
          </div>
        </div>
      </section>
      <ContactCta />
    </>
  );
}
