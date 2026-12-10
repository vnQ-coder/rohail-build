"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { site } from "@/data/site";

export default function Nav() {
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname; // auto-closes on route change
  const toggle = () => setOpenFor((cur) => (cur === pathname ? null : pathname));
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    // While the full-screen menu is open, keep page content out of the tab order / a11y tree.
    const behind = [document.getElementById("main"), document.querySelector("footer"), document.querySelector<HTMLElement>("[data-assistant-launcher]")].filter((el): el is HTMLElement => el !== null);
    behind.forEach((el) => { el.inert = open; });
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !open) return;
      setOpenFor(null);
      toggleRef.current?.focus(); // return focus to the control that opened the menu
    };
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
      behind.forEach((el) => { el.inert = false; });
    };
  }, [open]);

  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? "bg-obsidian/85 backdrop-blur-md border-b border-line" : "border-b border-transparent"}`}>
      <nav aria-label="Primary" className="mx-auto w-full max-w-site px-gutter flex h-16 items-center justify-between md:h-20">
        <Link href="/" className="font-display text-lg font-bold tracking-tight" aria-label={`${site.brand} home`}>
          ROHAIL<span className="text-lime">.</span>BUILD
        </Link>
        <ul className="hidden items-center gap-10 md:flex">
          {site.nav.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={active(l.href) ? "page" : undefined} className={`relative inline-block py-3 text-sm tracking-wide transition-colors hover:text-lime ${active(l.href) ? "text-lime" : "text-ink"}`}>
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/contact" className="rounded-full bg-lime px-5 py-2.5 text-sm font-medium text-obsidian transition hover:bg-ink">
              Start a project
            </Link>
          </li>
        </ul>
        <button ref={toggleRef} type="button" onClick={toggle} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} className="flex h-12 w-12 items-center justify-center md:hidden">
          {open ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-obsidian md:hidden">
          <ul className="mx-auto w-full max-w-site px-gutter flex flex-col gap-2 pt-10">
            {[{ href: "/", label: "Home" }, ...site.nav].map((l, i) => (
              <li key={l.href} className="border-b border-line">
                <Link href={l.href} className="flex items-baseline justify-between py-5 font-display text-4xl font-bold uppercase">
                  {l.label}
                  <span className="font-mono text-eyebrow uppercase tracking-eyebrow text-muted">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
