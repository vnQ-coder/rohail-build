"use client";
// The shadcn/ui Select, built on Radix, styled with this site's theme tokens.
import type { ComponentProps } from "react";
import * as Primitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { fieldClass } from "@/components/ui/field";

export const Select = Primitive.Root;
export const SelectValue = Primitive.Value;

export function SelectTrigger({ className = "", children, ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger className={`group flex cursor-pointer items-center justify-between gap-3 text-left data-placeholder:text-muted data-[state=open]:border-lime data-[state=open]:ring-3 data-[state=open]:ring-lime/30 ${fieldClass} ${className}`} {...props}>
      <span className="min-w-0 truncate">{children}</span>
      <Primitive.Icon asChild>
        <ChevronDown size={18} aria-hidden className="shrink-0 text-muted transition-transform group-data-[state=open]:rotate-180 group-data-[state=open]:text-lime" />
      </Primitive.Icon>
    </Primitive.Trigger>
  );
}

const scrollButton = "flex items-center justify-center py-1 text-muted";

export function SelectContent({ className = "", children, ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content position="popper" sideOffset={8} collisionPadding={12} className={`z-60 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) max-w-(--radix-select-content-available-width) overflow-hidden rounded-xl border border-line bg-surface ring-1 ring-hairline text-ink shadow-2xl shadow-obsidian motion-safe:data-[state=open]:animate-appear ${className}`} {...props}>
        <Primitive.ScrollUpButton className={scrollButton}><ChevronUp size={16} aria-hidden /></Primitive.ScrollUpButton>
        <Primitive.Viewport className="space-y-0.5 p-1.5">{children}</Primitive.Viewport>
        <Primitive.ScrollDownButton className={scrollButton}><ChevronDown size={16} aria-hidden /></Primitive.ScrollDownButton>
      </Primitive.Content>
    </Primitive.Portal>
  );
}

export function SelectItem({ className = "", children, ...props }: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item className={`relative flex min-h-11 cursor-pointer select-none items-center rounded-lg py-2.5 pl-3 pr-10 outline-none transition-colors data-highlighted:bg-elevated data-highlighted:text-ink data-[state=checked]:bg-lime/10 data-[state=checked]:text-lime ${className}`} {...props}>
      <Primitive.ItemText>{children}</Primitive.ItemText>
      <Primitive.ItemIndicator className="absolute right-3"><Check size={16} aria-hidden /></Primitive.ItemIndicator>
    </Primitive.Item>
  );
}
