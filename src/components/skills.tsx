"use client";
import { SkillOrbit } from "./skill-orbit";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { physicalSkills } from "@/lib/physical-skills";
const descriptions = [
  "Component-driven interfaces that turn complex product ideas into clear, responsive experiences.",
  "Typed application architecture that keeps frontend and backend contracts predictable as products grow.",
  "Full-stack web applications with server rendering, routing, authentication, and fast delivery.",
  "The foundation of my AI products, automation tools, data workflows, and backend services.",
  "Connecting language models, tools, and document retrieval into useful AI workflows.",
  "Building and experimenting with machine learning models for intelligent applications.",
  "Interactive browser experiences, asynchronous workflows, and the everyday logic behind the interface.",
  "Real-time 3D scenes, interactive worlds, and browser experiences with depth and motion.",
  "Responsive design systems with consistent spacing, typography, and accessible interface states.",
  "Integrating language models into assistants, content tools, and practical product workflows.",
  "Bringing document context into AI answers through indexing, retrieval, and grounded generation.",
  "Running language models locally for experiments and AI experiences with local inference.",
  "Python APIs for AI services and mobile products, with validation and clear request contracts.",
  "JavaScript services, API integrations, and asynchronous backend workflows.",
  "Flexible document data for applications such as student tools and shared material libraries.",
  "Relational data modelling and structured queries for application backends.",
  "Reproducible development environments and portable application services.",
  "Version control, focused changes, and a reliable history for every project I build.",
];
export function Skills() {
  const [selected, setSelected] = useState<number | null>(null);
  const detail = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const previous = useRef(0);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setSelected(null);
    });
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const select = (index: number) => {
    previous.current = index;
    setSelected(index);
  };
  const close = () => {
    setSelected(null);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLButtonElement>(
            `[data-skill-index="${previous.current}"]`,
          )
          ?.focus({ preventScroll: true }),
      ),
    );
  };
  useEffect(() => {
    if (selected !== null) detail.current?.focus({ preventScroll: true });
  }, [selected]);
  return (
    <section
      id="skills"
      ref={root}
      className="toolkit-section skills-flat-section"
      aria-label="Skills"
      onKeyDown={(e) => {
        if (selected !== null && e.key === "Escape") close();
      }}
    >
      <h2 className="skills-title">Skills</h2>
      <SkillOrbit selected={selected} onSelect={select} />
      <div
        className="skill-description-space"
        id="skill-description"
        aria-live="polite"
      >
        {selected === null ? (
          <p className="orbit-instruction">Select a skill to explore</p>
        ) : (
          <div
            ref={detail}
            className="orbit-detail flat-skill-detail"
            tabIndex={-1}
            role="region"
            aria-label={`${physicalSkills[selected].name} details`}
          >
            <button
              className="orbit-close"
              onClick={close}
              aria-label="Return to Developer orbit"
            >
              <X size={20} />
            </button>
            <h3>{physicalSkills[selected].name}</h3>
            <p>{descriptions[selected]}</p>
            <div className="orbit-navigation">
              <button
                aria-label="Previous skill"
                onClick={() => setSelected((selected + 17) % 18)}
              >
                <ArrowLeft size={18} />
              </button>
              <button onClick={close}>Back to orbit</button>
              <button
                aria-label="Next skill"
                onClick={() => setSelected((selected + 1) % 18)}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
