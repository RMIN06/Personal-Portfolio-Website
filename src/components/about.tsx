"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ColorFlow } from "./color-flow";
import { useExperience } from "@/components/experience-settings";

const IdentityCard = dynamic(
  () => import("./identity-card").then((module) => module.IdentityCard),
  { ssr: false },
);
gsap.registerPlugin(ScrollTrigger);
const statement =
  "I connect the dots between human needs, thoughtful design, and intelligent technology. 6+ AI Products shipped.";

export function About() {
  const root = useRef<HTMLElement>(null);
  const { reduced } = useExperience();
  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        ".reveal-word",
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-statement",
            start: "top 82%",
            end: "bottom 45%",
            scrub: 0.5,
          },
        },
      );
    }, root);
    return () => context.revert();
  }, [reduced]);
  return (
    <section
      id="about"
      ref={root}
      className="about-section"
      aria-label="About Muhammad Ibrahim"
    >
      <ColorFlow from="#171918" to="#e9eadf" />
      <div className="identity-card-stage">
        <IdentityCard />
      </div>
      <h2 className="about-statement">
        {statement.split(" ").map((word, index) => (
          <span className="reveal-word" key={index}>
            {word}{" "}
          </span>
        ))}
      </h2>
    </section>
  );
}
