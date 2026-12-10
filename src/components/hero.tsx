"use client";
import Image from "next/image";
import { HeroLiquidCursor } from "./hero-liquid-cursor";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { useExperience } from "@/components/experience-settings";

const ROLES = ["DEVELOPER", "AI ENGINEER", "DESIGNER"];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const circle = useRef<SVGCircleElement>(null);
  const face = useRef<SVGEllipseElement>(null);
  const liquidId = useId().replaceAll(":", "");
  const [typed, setTyped] = useState(ROLES[0]);
  const [inView, setInView] = useState(true);
  const { reduced } = useExperience();

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !inView) return;
    let index = 0;
    let length = ROLES[0].length;
    let deleting = true;
    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (document.hidden) {
        timeout = setTimeout(tick, 300);
        return;
      }
      if (deleting) {
        length--;
        setTyped(ROLES[index].slice(0, Math.max(0, length)));
        if (length <= 0) {
          index = (index + 1) % ROLES.length;
          deleting = false;
          timeout = setTimeout(tick, 100);
        } else timeout = setTimeout(tick, 24);
      } else {
        length++;
        setTyped(ROLES[index].slice(0, length));
        if (length >= ROLES[index].length) {
          deleting = true;
          timeout = setTimeout(tick, 1900);
        } else timeout = setTimeout(tick, 47);
      }
    };
    timeout = setTimeout(tick, 1900);
    return () => clearTimeout(timeout);
  }, [reduced, inView]);

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || !reveal.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const imageHeight = Math.min(bounds.height, (bounds.width * 610) / 409);
    const imageWidth = (imageHeight * 409) / 610;
    const faceY = bounds.height - imageHeight + imageHeight * 0.35;
    const onFace =
      Math.pow((x - bounds.width / 2) / (imageWidth * 0.23), 2) +
        Math.pow((y - faceY) / (imageHeight * 0.19), 2) <
      1.5;
    face.current?.setAttribute("cx", String(bounds.width / 2));
    face.current?.setAttribute("cy", String(faceY));
    face.current?.setAttribute("rx", String(imageWidth * 0.22));
    face.current?.setAttribute("ry", String(imageHeight * 0.18));
    circle.current?.setAttribute("cx", String(x));
    circle.current?.setAttribute("cy", String(y));
    circle.current?.setAttribute("r", String(Math.max(47, imageWidth * 0.21)));
    reveal.current.style.opacity = onFace ? "1" : "0";
  };

  return (
    <section id="hero" ref={root} className="hero-section">
      <HeroLiquidCursor active={!reduced && inView} />
      <h1 className="sr-only">
        Muhammad Ibrahim — Developer, AI Engineer & Designer
      </h1>
      <div className="hero-heading" aria-hidden="true">
        <span className="creative-word">CREATIVE</span>
        <span className="role-word">
          {reduced ? "DEVELOPER" : typed}
          <span className="typewriter-caret" />
        </span>
      </div>
      <div
        className="portrait-stage"
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => {
          if (reveal.current) reveal.current.style.opacity = "0";
        }}
      >
        <Image
          src="/images/portrait-enhanced.png"
          alt="Muhammad Ibrahim"
          fill
          priority
          sizes="(max-width: 700px) 100vw, 650px"
          className="hero-portrait"
        />
        <div ref={reveal} className="portrait-reveal" aria-hidden="true">
          <svg width="100%" height="100%" className="liquid-portrait">
            <defs>
              <filter
                id={`${liquidId}-flow`}
                x="-60%"
                y="-60%"
                width="220%"
                height="220%"
              >
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency=".016"
                  numOctaves="3"
                  seed="4"
                >
                  {!reduced && inView && (
                    <animate
                      attributeName="baseFrequency"
                      values=".016;.025;.016"
                      dur="2.2s"
                      repeatCount="indefinite"
                    />
                  )}
                </feTurbulence>
                <feDisplacementMap
                  in="SourceGraphic"
                  scale="55"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
                <feGaussianBlur stdDeviation="3" />
              </filter>
              <clipPath id={`${liquidId}-face`}>
                <ellipse ref={face} cx="0" cy="0" rx="0" ry="0" />
              </clipPath>
              <mask id={`${liquidId}-mask`} maskUnits="userSpaceOnUse">
                <circle
                  ref={circle}
                  cx="0"
                  cy="0"
                  r="80"
                  fill="white"
                  filter={`url(#${liquidId}-flow)`}
                />
              </mask>
            </defs>
            <image
              href="/images/portrait-robot.png"
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMax meet"
              mask={`url(#${liquidId}-mask)`}
              clipPath={`url(#${liquidId}-face)`}
            />
          </svg>
        </div>
      </div>
      <div className="hero-intro">
        <p>
          Muhammad
          <br />
          Ibrahim<span className="accent">.</span>
        </p>
      </div>
      <a href="#projects" className="hero-work-link">
        <span className="round-icon">
          <ArrowDown size={20} />
        </span>
        View work
      </a>
    </section>
  );
}
