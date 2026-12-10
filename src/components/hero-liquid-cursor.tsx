"use client";
import { useEffect, useId, useRef } from "react";
export function HeroLiquidCursor({ active }: { active: boolean }) {
  const root = useRef<SVGSVGElement>(null);
  const blobs = useRef<(SVGCircleElement | null)[]>([]);
  const id = useId().replaceAll(":", "");
  useEffect(() => {
    const svg = root.current,
      hero = svg?.closest("section");
    if (!active || !hero || !svg || !matchMedia("(pointer:fine)").matches)
      return;
    let frame = 0,
      visible = false;
    const pointer = { x: 0, y: 0 };
    const points = Array.from({ length: 6 }, () => ({ x: 0, y: 0 }));
    const move = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (!visible)
        points.forEach((p) => {
          p.x = pointer.x;
          p.y = pointer.y;
        });
      visible = true;
      svg.style.opacity = "1";
    };
    const leave = () => {
      visible = false;
      svg.style.opacity = "0";
    };
    const animate = () => {
      points.forEach((point, index) => {
        const destination = index === 0 ? pointer : points[index - 1];
        point.x += (destination.x - point.x) * 0.24;
        point.y += (destination.y - point.y) * 0.24;
        blobs.current[index]?.setAttribute("cx", String(point.x));
        blobs.current[index]?.setAttribute("cy", String(point.y));
      });
      frame = requestAnimationFrame(animate);
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, [active]);
  return active ? (
    <svg ref={root} className="hero-liquid-cursor" aria-hidden="true">
      <defs>
        <filter id={id}>
          <feGaussianBlur stdDeviation="8" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -8" />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>
        {Array.from({ length: 6 }, (_, i) => (
          <circle
            key={i}
            ref={(el) => {
              blobs.current[i] = el;
            }}
            r={42 - i * 5}
            fill="#d9ff85"
          />
        ))}
      </g>
    </svg>
  ) : null;
}
