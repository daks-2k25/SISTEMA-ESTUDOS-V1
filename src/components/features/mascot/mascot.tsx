"use client";

import { useEffect, useRef, useState } from "react";
import { FLAME_SPRITES, GEAR_SPRITES, MASCOT_COLORS, MASCOT_SPRITES, ropePixels, type FlightMode, type GearSprite, type MascotId, type MascotSprite } from "@/components/features/mascot/mascot-sprites";
import { useMascotDrag } from "@/components/features/mascot/use-mascot-drag";
import "@/components/features/mascot/mascot.css";

const SLEEP_AFTER_MS = 25_000;
const BUBBLE_MS = 2_800;
const JUMP_MS = 700;
const FULL_LOOK_DISTANCE_PX = 260;

function clampUnit(value: number): number {
  return Math.max(-1, Math.min(1, value / FULL_LOOK_DISTANCE_PX));
}

function useLookAndSleep(ref: React.RefObject<HTMLElement | null>) {
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [asleep, setAsleep] = useState(false);

  useEffect(() => {
    let timer = window.setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
    function wake() {
      window.clearTimeout(timer);
      setAsleep(false);
      timer = window.setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
    }
    function follow(event: PointerEvent) {
      wake();
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      setLook({
        x: clampUnit(event.clientX - (box.left + box.width / 2)),
        y: clampUnit(event.clientY - (box.top + box.height / 2)),
      });
    }
    window.addEventListener("pointermove", follow);
    window.addEventListener("keydown", wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("keydown", wake);
    };
  }, [ref]);

  return { look, asleep };
}

function usePhrase(phrases: string[]) {
  const [phrase, setPhrase] = useState<string | null>(null);
  const [jumping, setJumping] = useState(false);
  const next = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  function poke() {
    timers.current.forEach((id) => window.clearTimeout(id));
    setPhrase(phrases[next.current % phrases.length]);
    next.current += 1;
    setJumping(true);
    timers.current = [
      window.setTimeout(() => setJumping(false), JUMP_MS),
      window.setTimeout(() => setPhrase(null), BUBBLE_MS),
    ];
  }

  return { phrase, jumping, poke };
}

function SpritePixels({ rows }: { rows: string[] }) {
  return rows.flatMap((row, y) =>
    Array.from(row).map((key, x) =>
      key === "." ? null : <rect key={x + "-" + y} x={x} y={y} width={1.02} height={1.02} fill={MASCOT_COLORS[key]} />,
    ),
  );
}

function Gear({ sprites, className }: { sprites: GearSprite[]; className?: string }) {
  return sprites.map((gear) => (
    <g key={gear.x} className={className} transform={`translate(${gear.x} ${gear.y})`}>
      <SpritePixels rows={gear.rows} />
    </g>
  ));
}

function FlightGear({ mode, grips }: { mode: FlightMode | null; grips: MascotSprite["grips"] }) {
  if (!mode) return null;
  return (
    <>
      {ropePixels(mode, grips).map((pixel, index) => (
        <rect key={index} x={pixel.x} y={pixel.y} width={1.02} height={1.02} fill={MASCOT_COLORS.k} />
      ))}
      <Gear sprites={GEAR_SPRITES[mode]} />
      {mode === "jetpack" ? <g className="mascot-flame"><Gear sprites={FLAME_SPRITES} /></g> : null}
    </>
  );
}

function Eyes({ sprite, look, asleep }: { sprite: MascotSprite; look: { x: number; y: number }; asleep: boolean }) {
  const offset = asleep ? { x: 0, y: 0 } : look;
  return (
    <g className="mascot-look" style={{ transform: `translate(${offset.x * 0.7}px, ${offset.y * 0.6}px)` }}>
      {sprite.eyes.map((eye) => (
        <g key={eye.x} className="mascot-eye" data-asleep={asleep}>
          <rect x={eye.x} y={eye.y} width={2} height={2} fill={sprite.eyeColor} />
          {asleep ? null : <rect x={eye.x} y={eye.y} width={0.6} height={0.6} fill="#ffffff" />}
        </g>
      ))}
    </g>
  );
}

function stateOf(jumping: boolean, asleep: boolean, moving: boolean): "jump" | "sleep" | "idle" | "moving" {
  if (moving) return "moving";
  if (jumping) return "jump";
  return asleep ? "sleep" : "idle";
}

export function Mascot({ id }: { id: MascotId }) {
  const sprite = MASCOT_SPRITES[id];
  const ref = useRef<HTMLButtonElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const { look, asleep } = useLookAndSleep(ref);
  const { phrase, jumping, poke } = usePhrase(sprite.phrases);
  const { handlers, dragging, flightMode } = useMascotDrag(wrapper, poke);
  const moving = dragging || flightMode !== null;
  const sleeping = asleep && !moving;

  return (
    <div ref={wrapper} className="mascot">
      <div role="status">{phrase ? <p className="mascot-bubble">{phrase}</p> : null}</div>
      <button ref={ref} type="button" {...handlers} data-dragging={dragging} aria-label="Falar com o mascote ou arrastar" className="mascot-button">
        {sleeping ? <span aria-hidden className="mascot-zzz">z</span> : null}
        <span className="mascot-body" data-state={stateOf(jumping, sleeping, moving)}>
          <svg aria-hidden viewBox="0 0 16 16" shapeRendering="crispEdges" className="block w-full overflow-visible">
            <FlightGear mode={flightMode} grips={sprite.grips} />
            <SpritePixels rows={sprite.rows} />
            <Eyes sprite={sprite} look={look} asleep={sleeping} />
          </svg>
        </span>
      </button>
    </div>
  );
}
