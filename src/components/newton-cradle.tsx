"use client";
import { useEffect, useId, useRef } from "react";
export function NewtonCradle({
  ready,
  reduced,
  onTick,
  onComplete,
}: {
  ready: boolean;
  reduced: boolean;
  onTick: (tick: number) => void;
  onComplete: () => void;
}) {
  const id = useId().replaceAll(":", "");
  const balls = useRef<(SVGGElement | null)[]>([]);
  useEffect(() => {
    if (!ready) return;
    let frame = 0,
      lastTick = 0;
    let previous = performance.now(),
      elapsed = 0;
    const animate = (now: number) => {
      // Advance simulation time in bounded steps so a busy frame cannot skip impacts.
      elapsed += Math.min(60, now - previous) / (reduced ? 150 : 900);
      previous = now;
      const step = Math.min(3, Math.floor(elapsed));
      const t = Math.min(1, elapsed - step);
      const incoming = step % 2 === 0 ? 0 : 4;
      const outgoing = incoming === 0 ? 4 : 0;
      balls.current.forEach((ball, i) => {
        let angle = 0;
        if (!reduced && i === incoming && t < 0.5)
          angle = (i === 0 ? 1 : -1) * 36 * Math.cos(t * Math.PI);
        if (!reduced && i === outgoing && t >= 0.5)
          angle = (i === 0 ? 1 : -1) * 36 * Math.sin((t - 0.5) * Math.PI);
        ball?.setAttribute("transform", `rotate(${angle} ${136 + i * 32} 57)`);
      });
      const count = Math.min(4, Math.max(0, Math.floor(elapsed + 0.5)));
      if (count > lastTick) {
        lastTick = count;
        onTick(count);
      }
      if (elapsed >= 4) onComplete();
      else frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [ready, reduced, onTick, onComplete]);
  return (
    <svg
      className="newton-cradle"
      viewBox="0 0 400 280"
      aria-label="Newton's cradle"
      role="img"
    >
      <defs>
        <radialGradient id={`${id}-ball`} cx="32%" cy="24%" r="75%">
          <stop stopColor="#ffffff" />
          <stop offset=".2" stopColor="#c6d3ce" />
          <stop offset=".47" stopColor="#617870" />
          <stop offset=".63" stopColor="#d9ff85" />
          <stop offset=".7" stopColor="#22352d" />
          <stop offset="1" stopColor="#07100b" />
        </radialGradient>
        <linearGradient id={`${id}-frame`}>
          <stop stopColor="#26352e" />
          <stop offset=".35" stopColor="#c2d0c6" />
          <stop offset=".5" stopColor="#f6ffe9" />
          <stop offset=".65" stopColor="#576e5d" />
          <stop offset="1" stopColor="#1b2e21" />
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="#000" stopOpacity=".7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="253" rx="155" ry="19" fill={`url(#${id}-shadow)`} />
      <path
        d="M75 241V54Q75 35 95 35H305Q325 35 325 54V241"
        fill="none"
        stroke="#33433b"
        strokeWidth="9"
        transform="translate(12 -8)"
      />
      {Array.from({ length: 5 }, (_, i) => (
        <g
          key={i}
          ref={(el) => {
            balls.current[i] = el;
          }}
        >
          <path
            d={`M${136 + i * 32} 57l-7 125m7-125 7 125`}
            stroke="#b6c5b2"
            strokeWidth="1.1"
            fill="none"
          />
          <circle cx={136 + i * 32} cy="194" r="16" fill={`url(#${id}-ball)`} />
        </g>
      ))}
      <path
        d="M70 242V64Q70 48 88 48H312Q330 48 330 64V242"
        stroke={`url(#${id}-frame)`}
        strokeWidth="9"
        fill="none"
      />
      <path
        d="M53 243H347"
        stroke={`url(#${id}-frame)`}
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
  );
}
