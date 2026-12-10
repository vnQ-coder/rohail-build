const items = [
  ["Scope", "Web · Mobile · Backend · Cloud · AI"],
  ["Engagement", "Direct, senior-level, end to end"],
  ["Delivery", "Phased, demoed, documented"],
  ["Built for", "Founders, SaaS teams and companies modernising software"],
];
export default function TrustStrip() {
  return (
    <section aria-label="At a glance" className="border-b border-line bg-graphite">
      <dl className="mx-auto w-full max-w-site px-gutter grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4">
        {items.map(([k, v]) => (
          <div key={k} className="pr-6">
            <dt className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-2">{k}</dt>
            <dd className="text-sm leading-snug text-ink md:text-base">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
