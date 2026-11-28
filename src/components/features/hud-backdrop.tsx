const CROSS_SPACING = 72;

export function HudBackdrop() {
  return (
    <svg aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" style={{ color: "var(--hud)" }}>
      <defs>
        <pattern id="hud-cruzes" width={CROSS_SPACING} height={CROSS_SPACING} patternUnits="userSpaceOnUse">
          <path d="M36 31 V41 M31 36 H41" stroke="currentColor" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hud-cruzes)" />
      <circle cx="12%" cy="38%" r="260" fill="none" stroke="currentColor" strokeWidth="26" opacity="0.35" />
      <circle cx="12%" cy="38%" r="190" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />
      <circle cx="92%" cy="82%" r="160" fill="none" stroke="currentColor" strokeWidth="18" opacity="0.3" />
      <path d="M0 64 H120 M140 64 H160" stroke="currentColor" strokeWidth="2" />
      <text x="24" y="56" fill="currentColor" fontFamily="monospace" fontSize="11" letterSpacing="3">
        {"// DEVJR-120 · SYS"}
      </text>
    </svg>
  );
}
