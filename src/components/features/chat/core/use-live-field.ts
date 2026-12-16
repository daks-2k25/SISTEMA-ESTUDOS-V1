"use client";

import { useEffect, useRef } from "react";

const WAVE_REACH = 190;
const MAX_BOOST = 1.1;

function clampUnit(value: number): string {
  return Math.max(-1, Math.min(1, value)).toFixed(2);
}

function reactTo(stage: HTMLElement, event: PointerEvent): void {
  stage.querySelectorAll<HTMLElement>(".core-bar").forEach((bar) => {
    const box = bar.getBoundingClientRect();
    const distance = Math.hypot(event.clientX - (box.left + box.width / 2), event.clientY - (box.top + box.height / 2));
    bar.style.setProperty("--boost", (1 + Math.max(0, 1 - distance / WAVE_REACH) * MAX_BOOST).toFixed(2));
  });
  const area = stage.getBoundingClientRect();
  stage.style.setProperty("--pull-x", clampUnit((event.clientX - (area.left + area.width / 2)) / (area.width / 2)));
  stage.style.setProperty("--pull-y", clampUnit((event.clientY - (area.top + area.height / 2)) / (area.height / 2)));
}

export function useLiveField<Stage extends HTMLElement>() {
  const ref = useRef<Stage>(null);
  useEffect(() => {
    function react(event: PointerEvent) {
      if (ref.current) reactTo(ref.current, event);
    }
    window.addEventListener("pointermove", react);
    return () => window.removeEventListener("pointermove", react);
  }, []);
  return ref;
}
