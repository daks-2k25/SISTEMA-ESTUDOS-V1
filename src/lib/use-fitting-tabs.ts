"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { countFittingTabs } from "@/services/tab-overflow";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useFittingTabs() {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const reservedRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState<number | null>(null);

  useBrowserLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    const reserved = reservedRef.current;
    const list = measure?.querySelector("ul");
    if (!container || !reserved || !list) return;

    function update() {
      if (!container || !reserved || !list) return;
      const widths = Array.from(list.children, (item) => item.getBoundingClientRect().width);
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      const outerGap = parseFloat(getComputedStyle(container).columnGap) || 0;
      const available = container.getBoundingClientRect().width - reserved.getBoundingClientRect().width - outerGap;
      setCount(countFittingTabs(widths, gap, available));
    }

    update();
    const observer = new ResizeObserver(update);
    [container, reserved, list].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return { containerRef, measureRef, reservedRef, count };
}
