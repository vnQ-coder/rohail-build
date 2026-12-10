import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const base =
  "group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-sm font-medium tracking-wide transition-[background-color,color,border-color,transform] duration-200 ease-precise min-h-12";
const variants = {
  primary: "bg-lime text-obsidian hover:bg-ink hover:-translate-y-0.5",
  ghost: "border border-line text-ink hover:border-lime hover:text-lime",
};

type SharedProps = { variant?: keyof typeof variants; arrow?: boolean; className?: string; children: ReactNode };
type LinkButtonProps = SharedProps & Omit<ComponentProps<typeof Link>, keyof SharedProps>;
type NativeButtonProps = SharedProps & Omit<ComponentProps<"button">, keyof SharedProps> & { href?: undefined };

export default function Button({ variant = "primary", children, arrow = true, className = "", ...rest }: LinkButtonProps | NativeButtonProps) {
  const cls = `${base} ${variants[variant]} ${className}`;
  const icon = arrow && (
    <ArrowUpRight size={16} aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
  );
  if (rest.href !== undefined) {
    return (
      <Link {...rest} className={cls}>
        {children}
        {icon}
      </Link>
    );
  }
  return (
    <button {...rest} className={cls}>
      {children}
      {icon}
    </button>
  );
}
