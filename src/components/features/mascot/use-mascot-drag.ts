"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { planFlight, poseAt, type Flight, type Offset, type Pose } from "@/components/features/mascot/mascot-flight";
import type { FlightMode } from "@/components/features/mascot/mascot-sprites";

const DRAG_THRESHOLD_PX = 5;
const HOME: Pose = { x: 0, y: 0, rotation: 0 };

interface Grab {
  pointer: Offset;
  origin: Offset;
  min: Offset;
  max: Offset;
  moved: boolean;
}

function grabFrom(element: HTMLElement, event: PointerEvent, current: Offset): Grab {
  const box = element.getBoundingClientRect();
  return {
    pointer: { x: event.clientX, y: event.clientY },
    origin: { x: current.x, y: current.y },
    min: { x: current.x - box.left, y: current.y - box.top },
    max: { x: current.x + window.innerWidth - box.right, y: current.y + window.innerHeight - box.bottom },
    moved: false,
  };
}

function dragTo(grab: Grab, event: PointerEvent): Pose {
  const x = grab.origin.x + event.clientX - grab.pointer.x;
  const y = grab.origin.y + event.clientY - grab.pointer.y;
  return {
    x: Math.max(grab.min.x, Math.min(grab.max.x, x)),
    y: Math.max(grab.min.y, Math.min(grab.max.y, y)),
    rotation: 0,
  };
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useMascotDrag(wrapper: RefObject<HTMLElement | null>, onTap: () => void) {
  const pose = useRef<Pose>(HOME);
  const grab = useRef<Grab | null>(null);
  const frame = useRef(0);
  const dragged = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [flightMode, setFlightMode] = useState<FlightMode | null>(null);

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  function place(next: Pose) {
    pose.current = next;
    wrapper.current?.style.setProperty("translate", next.x + "px " + next.y + "px");
    wrapper.current?.style.setProperty("rotate", next.rotation + "deg");
  }

  function fly(flight: Flight) {
    const start = performance.now();
    setFlightMode(flight.mode);
    function step(now: number) {
      const t = (now - start) / flight.duration;
      if (t >= 1) {
        place(HOME);
        setFlightMode(null);
        return;
      }
      place(poseAt(flight, t));
      frame.current = window.requestAnimationFrame(step);
    }
    frame.current = window.requestAnimationFrame(step);
  }

  function release() {
    const current = grab.current;
    grab.current = null;
    setDragging(false);
    if (!current) return;
    dragged.current = current.moved;
    const flight = prefersReducedMotion() ? null : planFlight(pose.current);
    if (flight) fly(flight);
    else place(HOME);
  }

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0 || grab.current) return;
      window.cancelAnimationFrame(frame.current);
      setFlightMode(null);
      place({ ...pose.current, rotation: 0 });
      dragged.current = false;
      event.currentTarget.setPointerCapture(event.pointerId);
      grab.current = grabFrom(event.currentTarget, event, pose.current);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const current = grab.current;
      if (!current) return;
      const distance = Math.hypot(event.clientX - current.pointer.x, event.clientY - current.pointer.y);
      if (!current.moved && distance < DRAG_THRESHOLD_PX) return;
      current.moved = true;
      setDragging(true);
      place(dragTo(current, event));
    },
    onPointerUp: release,
    onPointerCancel: release,
    onClick() {
      if (!dragged.current) onTap();
      dragged.current = false;
    },
  };

  return { handlers, dragging, flightMode };
}
