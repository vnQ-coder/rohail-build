import Link from "next/link";
import { site } from "@/data/site";
import BackToTop from "@/components/BackToTop";

export default function Footer() {
  const socials = Object.entries(site.social).filter(([, v]) => v);
  return (
    <footer className="border-t border-line bg-graphite">
      <div className="mx-auto w-full max-w-site px-gutter grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="font-display text-3xl font-bold uppercase leading-none md:text-5xl">
            Let&rsquo;s build{" "}<br />
            <span className="text-lime">something durable.</span>
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-4">Navigate</p>
          <ul className="text-sm">
            {[{ href: "/", label: "Home" }, ...site.nav].map((l) => (
              <li key={l.href}><Link href={l.href} className="inline-block py-2 hover:text-lime">{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted mb-4">Connect</p>
          <ul className="text-sm">
            <li><Link href="/contact" className="inline-block py-2 hover:text-lime">Project inquiry</Link></li>
            <li><Link href="/privacy" className="inline-block py-2 hover:text-lime">Privacy</Link></li>
            {socials.map(([k, v]) => (
              <li key={k}><a href={v} rel="noopener noreferrer" target="_blank" className="inline-block py-2 capitalize hover:text-lime">{k}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto w-full max-w-site px-gutter flex flex-col gap-2 py-6 font-mono text-xs text-muted sm:flex-row sm:justify-between">
          <span className="flex flex-wrap items-center gap-x-6"><span>© {new Date().getFullYear()} {site.brand}</span><BackToTop className="inline-block py-2 hover:text-lime" /></span>
          <span>{site.title}</span>
        </div>
      </div>
    </footer>
  );
}
