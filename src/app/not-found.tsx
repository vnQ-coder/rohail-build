import Button from "@/components/ui/Button";
export const metadata = { title: "Page not found", robots: { index: false } };
export default function NotFound() {
  return (
    <section className="mx-auto w-full max-w-site px-gutter flex min-h-[80vh] flex-col justify-center pt-24">
      <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-6">Error 404</p>
      <h1 className="font-display text-hero font-bold uppercase leading-hero">Off <span className="text-lime">the map.</span></h1>
      <p className="mt-6 max-w-md text-muted">That page doesn&rsquo;t exist or has moved.</p>
      <div className="mt-10"><Button href="/">Back home</Button></div>
    </section>
  );
}
