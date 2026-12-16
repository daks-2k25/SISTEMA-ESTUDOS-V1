"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Ellipsis, type LucideIcon } from "lucide-react";
import { isActive } from "@/components/ui/tabs";
import { cn } from "@/lib/cn";

export interface MoreMenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

function useCloseOnOutsideClick(isOpen: boolean, close: () => void) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);

  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    if (!isOpen) return;
    function handlePointer(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) closeRef.current();
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeRef.current();
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  return containerRef;
}

export function MoreMenu({ items }: { items: MoreMenuItem[] }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useCloseOnOutsideClick(isOpen, () => setIsOpen(false));
  const hasActiveItem = items.some((item) => isActive(pathname, item.href));

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 rounded-md border px-4 font-mono text-xs font-bold tracking-wider uppercase transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          hasActiveItem ? "border-tag bg-tag text-tag-ink" : "border-line bg-surface text-ink hover:bg-surface-2",
        )}
      >
        <Ellipsis aria-hidden className="size-4" />
        Mais
        <ChevronDown aria-hidden className={cn("size-4 transition", isOpen && "rotate-180")} />
      </button>
      {isOpen ? (
        <ul role="menu" className="absolute right-0 z-50 mt-2 min-w-56 space-y-1 rounded-md border border-line bg-surface p-2 shadow-xl">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <li key={item.href} role="none">
                <Link
                  role="menuitem"
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-sm px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-accent",
                    active ? "bg-tag text-tag-ink" : "text-ink hover:bg-surface-2",
                  )}
                >
                  <Icon aria-hidden className="size-4" />
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 ? (
                    <span className="ml-auto rounded-sm bg-accent px-1.5 py-0.5 font-mono text-xs font-bold text-on-accent">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
