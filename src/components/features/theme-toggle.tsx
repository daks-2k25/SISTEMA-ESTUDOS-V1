"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import {
  DARK_DESIGN,
  LIGHT_DESIGN,
  readDesign,
  saveDesign,
  subscribeToDesign,
} from "@/lib/design-preference";

export function ThemeToggle() {
  const design = useSyncExternalStore(subscribeToDesign, readDesign, () => null);
  const isDark = design === DARK_DESIGN;
  const Icon = isDark ? Sun : Moon;
  const label = isDark ? "Ativar modo claro" : "Ativar modo escuro";

  return (
    <button
      type="button"
      onClick={() => saveDesign(isDark ? LIGHT_DESIGN : DARK_DESIGN)}
      aria-label={label}
      title={label}
      className="inline-flex size-11 items-center justify-center rounded-md border border-line bg-surface-2 text-ink transition hover:border-ink/40"
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
}
