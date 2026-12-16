import { cn } from "@/lib/cn";

const STARS = Array.from({ length: 46 }, (_, index) => ({
  left: (index * 37) % 100,
  top: (index * 61) % 100,
  size: 2 + (index % 2),
  delay: (index % 9) * 0.31,
}));

export function PanelSky() {
  return (
    <>
      {STARS.map((star, index) => (
        <span key={index} aria-hidden className="chat-panel-star" style={{ left: star.left + "%", top: star.top + "%", width: star.size, height: star.size, animationDelay: star.delay + "s" }} />
      ))}
      <span aria-hidden className="chat-panel-comet" />
    </>
  );
}

export function PixelAstronaut() {
  return (
    <svg aria-hidden viewBox="0 0 12 12" shapeRendering="crispEdges" className="chat-panel-hop size-14 shrink-0">
      <path fill="#e7e1f5" d="M3 0h6v1h1v6H9v1H3V7H2V1h1z" />
      <path fill="#7c3aed" d="M3 2h6v4H3z" />
      <path fill="#a78bfa" d="M4 3h2v1H4z" />
      <path fill="#5b21b6" d="M3 8h6v3H3zM1 8h2v2H1zM9 8h1v2H9z" />
      <path fill="#fde047" d="M5 9h2v1H5z" />
      <path fill="#e7e1f5" d="M3 11h2v1H3zM7 11h2v1H7z" />
      <path fill="#a78bfa" d="M10 3h1v9h-1z" />
      <path fill="#ff5a1f" d="M9 0h3v3H9z" />
    </svg>
  );
}

export function Planet({ className }: { className: string }) {
  return (
    <span aria-hidden className={cn("relative inline-flex items-center justify-center", className)}>
      <span className="size-1/2 rounded-full bg-[radial-gradient(circle_at_30%_30%,#fde047,#ff5a1f_45%,#5b21b6)] shadow-[0_0_24px_6px_rgba(255,90,31,0.5)]" />
      <span className="chat-panel-orbit absolute inset-0 rounded-full border border-[#a78bfa]/50">
        <i className="absolute -top-1 left-1/2 size-2.5 bg-[#a78bfa] shadow-[0_0_10px_3px_rgba(167,139,250,0.8)]" />
      </span>
    </span>
  );
}
