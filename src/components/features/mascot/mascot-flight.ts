import type { FlightMode } from "@/components/features/mascot/mascot-sprites";

export interface Offset {
  x: number;
  y: number;
}

export interface Pose extends Offset {
  rotation: number;
}

export interface Flight {
  mode: FlightMode;
  from: Offset;
  duration: number;
}

const ALREADY_HOME_PX = 24;
const JETPACK_MAX_HEIGHT_PX = 160;
const PARACHUTE_MAX_SLOPE = 0.6;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function modeFor(from: Offset): FlightMode {
  const height = -from.y;
  if (height < JETPACK_MAX_HEIGHT_PX) return "jetpack";
  return Math.abs(from.x) < height * PARACHUTE_MAX_SLOPE ? "parachute" : "glide";
}

const MS_PER_PX: Record<FlightMode, number> = { parachute: 5, glide: 2.8, jetpack: 2.2 };

export function planFlight(from: Offset): Flight | null {
  const distance = Math.hypot(from.x, from.y);
  if (distance < ALREADY_HOME_PX) return null;
  const mode = modeFor(from);
  return { mode, from, duration: clamp(distance * MS_PER_PX[mode], 1100, 4200) };
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

function parachutePose(from: Offset, t: number): Pose {
  const sway = Math.sin(t * Math.PI * 5) * (1 - t);
  return { x: from.x * (1 - easeInOut(t)) + sway * 22, y: from.y * (1 - t), rotation: sway * 12 };
}

function glidePose(from: Offset, t: number): Pose {
  const left = 1 - easeInOut(t);
  const swoop = Math.sin(t * Math.PI);
  return { x: from.x * left, y: from.y * left + swoop * 70, rotation: -Math.sign(from.x) * swoop * 18 };
}

function jetpackPose(from: Offset, t: number): Pose {
  const left = 1 - easeInOut(t);
  const arc = Math.sin(t * Math.PI);
  return { x: from.x * left, y: from.y * left - arc * 190, rotation: -Math.sign(from.x) * arc * 22 };
}

const POSES: Record<FlightMode, (from: Offset, t: number) => Pose> = {
  parachute: parachutePose,
  glide: glidePose,
  jetpack: jetpackPose,
};

export function poseAt(flight: Flight, t: number): Pose {
  return POSES[flight.mode](flight.from, clamp(t, 0, 1));
}
