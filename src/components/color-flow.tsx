"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "./experience-settings";

gsap.registerPlugin(ScrollTrigger);
const entering = "M0 30 C380 12 820 134 1440 66 L1440 220 L0 220 Z";
const settled = "M0 10 C380 35 820 -12 1440 12 L1440 220 L0 220 Z";

export function ColorFlow({ from, to }: { from: string; to: string }) {
  const root = useRef<SVGSVGElement>(null);
  const shape = useRef<SVGPathElement>(null);
  const { reduced } = useExperience();
  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        shape.current,
        { attr: { d: entering } },
        {
          attr: { d: settled },
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "top 15%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, root);
    return () => context.revert();
  }, [reduced]);
  return (
    <svg
      ref={root}
      className="color-flow section-wave"
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      style={{ background: from }}
      aria-hidden="true"
      focusable="false"
    >
      <path ref={shape} fill={to} d={reduced ? settled : entering} />
    </svg>
  );
}
