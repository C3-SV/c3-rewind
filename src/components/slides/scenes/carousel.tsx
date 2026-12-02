"use client";

import "./carousel.css";
import { useEffect, useState, type CSSProperties } from "react";
import { useScene } from "../scene-context.tsx";

const FIRST_MS = 8000; // let the scene's own entrance finish before the first swap
const EVERY_MS = 5200;

/* Auto-rotating photo selection. Rotation stops while the viewer holds the line (hover/focus), off-screen, in PDF and under reduced motion. */
export function useCarousel(options: string[], initial: string) {
  const { active, reducedMotion, staticMode } = useScene();
  const [selected, setSelected] = useState(initial);
  const [prev, setPrev] = useState<string | null>(null);
  const [held, setHeld] = useState(false);
  const current = options.includes(selected) ? selected : options[0] ?? initial;
  const auto = active && !reducedMotion && !staticMode && !held && options.length > 1;
  const ms = prev === null ? FIRST_MS : EVERY_MS;

  const pick = (slot: string) => { if (slot === current) return; setPrev(current); setSelected(slot); };

  useEffect(() => {
    if (!auto) return;
    const next = options[(options.indexOf(current) + 1) % options.length];
    const t = setTimeout(() => { setPrev(current); setSelected(next); }, ms);
    return () => clearTimeout(t);
  }, [auto, current, ms, options]);

  return {
    current, prev, pick, auto, ms,
    hold: { onMouseEnter: () => setHeld(true), onMouseLeave: () => setHeld(false), onFocus: () => setHeld(true), onBlur: () => setHeld(false) },
  };
}

/* Thin segmented line: one hairline per photo; the current one fills as the timer runs. */
export function CarouselLine({ slots, car, alt, label, className = "", style }: {
  slots: string[]; car: ReturnType<typeof useCarousel>; alt: (slot: string) => string; label: string; className?: string; style?: CSSProperties;
}) {
  const { staticMode, recipient } = useScene();
  if (staticMode || slots.length < 2) return null;
  return (
    <div className={`cs-line${car.auto ? " is-auto" : ""} ${className}`} role="group" aria-label={label} style={{ "--ms": `${car.ms}ms`, ...style } as CSSProperties} {...car.hold}>
      {slots.map((slot) => (
        <button type="button" key={slot} data-slot={slot} aria-label={`${recipient?.id === "mit" ? "View" : "Ver"}: ${alt(slot)}`} aria-pressed={car.current === slot} onClick={() => car.pick(slot)}><i /></button>
      ))}
    </div>
  );
}
