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

const ICON_STYLE = "absolute size-6 transition-all duration-500 ease-out motion-reduce:transition-none";

export function ThemeToggle() {
  const design = useSyncExternalStore(subscribeToDesign, readDesign, () => null);
  const isDark = design === DARK_DESIGN;
  const label = isDark ? "Ativar modo claro" : "Ativar modo escuro";

  return (
    <button
      type="button"
      onClick={() => saveDesign(isDark ? LIGHT_DESIGN : DARK_DESIGN)}
      aria-label={label}
      title={label}
      className="relative inline-flex size-11 items-center justify-center rounded-full transition hover:bg-surface-2"
    >
      <Sun
        aria-hidden
        className={`${ICON_STYLE} text-accent ${isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
      />
      <Moon
        aria-hidden
        className={`${ICON_STYLE} text-highlight ${isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`}
      />
    </button>
  );
}
