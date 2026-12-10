import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";

export default function ContactCta() {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden py-28 md:py-44">
      <div className="absolute left-1/2 top-1/2 -z-10 size-150 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/10 blur-glow" aria-hidden />
      <div className="mx-auto w-full max-w-site px-gutter text-center">
        <Reveal><p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-8">Start a project</p></Reveal>
        <Reveal delay={0.05}>
          <h2 id="cta-title" className="mx-auto max-w-5xl font-display text-display font-bold uppercase leading-display tracking-tight text-balance">
            Have a product that needs to <span className="text-lime">work at scale?</span>
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mx-auto mt-8 max-w-xl text-lg text-muted">Tell me what you&rsquo;re building: the problem, the constraints and the timeline.</p>
          <div className="mt-10 flex justify-center"><Button href="/contact">Let&rsquo;s Discuss a Project</Button></div>
        </Reveal>
      </div>
    </section>
  );
}
