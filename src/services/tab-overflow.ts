export function countFittingTabs(widths: number[], gap: number, available: number): number {
  let used = 0;
  for (const [index, width] of widths.entries()) {
    used += width + (index > 0 ? gap : 0);
    if (used > available) return index;
  }
  return widths.length;
}
