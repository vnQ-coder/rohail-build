import { engagementRange } from "@/data/site";
import ContactForm from "@/components/ContactForm";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact",
  description: "Start a project conversation. Share your goals, timeline and budget.",
  path: "/contact",
});

export default function Contact() {
  return (
    <section className="pb-28 pt-36 md:pt-48">
      <div className="mx-auto w-full max-w-site px-gutter grid gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-8">Contact</p>
          <h1 className="font-display text-display font-bold uppercase leading-display tracking-tight">Let&rsquo;s talk about <span className="text-lime">your build.</span></h1>
          <p className="mt-8 max-w-md text-lg text-muted">Describe what you&rsquo;re trying to achieve. The more context you share, the more useful the conversation will be.</p>
          <ul className="mt-10 space-y-3 text-sm text-muted">
            <li>— Product builds, platform rebuilds and AI automation</li>
            <li>— Engagements are generally in the {engagementRange} range</li>
            <li>— Share the problem, constraints and timeline</li>
          </ul>
        </div>
        <div className="md:col-span-6 md:col-start-7"><ContactForm /></div>
      </div>
    </section>
  );
}
