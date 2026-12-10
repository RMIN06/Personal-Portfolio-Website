"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Grid2X2,
  Orbit,
} from "lucide-react";
import { ColorFlow } from "./color-flow";
import { projects } from "@/lib/projects";
import { useExperience } from "@/components/experience-settings";

const STEP = 320;
export function ProjectsGallery() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [grid, setGrid] = useState(false);
  const [visible, setVisible] = useState(false);
  const current = useRef(0);
  const target = useRef(0);
  const drag = useRef({
    start: 0,
    scroll: 0,
    last: 0,
    time: 0,
    velocity: 0,
    moved: false,
  });
  const { reduced } = useExperience();
  const flat = reduced || grid;
  const count = projects.length;
  const go = (index: number) =>
    rail.current?.scrollTo({
      left: Math.max(0, Math.min(count - 1, index)) * STEP,
      behavior: reduced ? "instant" : "smooth",
    });

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const element = stage.current;
    if (!element || flat) return;
    const wheel = (event: WheelEvent) => {
      const amount = event.shiftKey
        ? event.deltaX || event.deltaY
        : event.deltaX;
      if (Math.abs(amount) < 0.5) return;
      event.preventDefault();
      if (rail.current)
        rail.current.scrollLeft += amount * (event.deltaMode === 1 ? 20 : 1);
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [flat]);
  useEffect(() => {
    if (flat || !visible) return;
    let frame = 0;
    let previous = 0;
    const render = (time: number) => {
      const delta = previous
        ? Math.min((time - previous) / 1000, 0.05)
        : 1 / 60;
      previous = time;
      current.current +=
        (target.current - current.current) * (1 - Math.exp(-11 * delta));
      const mobile = window.innerWidth < 700;
      const radius = mobile ? 365 : 790;
      const spacing = mobile ? 0.8 : 0.54;
      cards.current.forEach((card, index) => {
        if (!card) return;
        const offset =
          ((index - current.current + count * 100 + count / 2) % count) -
          count / 2;
        const angle = offset * spacing;
        card.style.transform = `translate(-50%, -50%) translate3d(${Math.sin(angle) * radius}px, ${Math.sin(angle) * 22}px, ${(Math.cos(angle) - 1) * radius}px) rotateY(${-angle * 36}deg)`;
        card.style.opacity =
          Math.abs(offset) < 3
            ? String(1 - Math.min(0.65, Math.abs(offset) * 0.2))
            : "0";
        card.style.visibility = Math.abs(offset) < 3 ? "visible" : "hidden";
        card.style.zIndex = String(20 - Math.round(Math.abs(offset) * 3));
      });
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [flat, visible, count]);

  return (
    <section
      ref={root}
      id="projects"
      className={`projects-section ${flat ? "projects-flat" : ""}`}
    >
      <ColorFlow from="#e9eadf" to="#171918" />
      <div className="work-heading">
        <h2>Selected work.</h2>
        {!reduced && (
          <button
            onClick={() => setGrid(!grid)}
            className="view-toggle icon-control"
            aria-label={grid ? "Explore in 3D" : "View as a grid"}
            title={grid ? "Explore in 3D" : "View as a grid"}
            aria-pressed={grid}
          >
            {grid ? <Orbit size={20} /> : <Grid2X2 size={20} />}
          </button>
        )}
      </div>
      <div
        ref={stage}
        className="project-stage"
        role="region"
        aria-label="Project gallery, scroll horizontally"
        tabIndex={0}
        onKeyDown={(event) => {
          if (
            !flat &&
            (event.key === "ArrowRight" || event.key === "ArrowLeft")
          ) {
            event.preventDefault();
            go(active + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onPointerDown={(event) => {
          drag.current = {
            start: event.clientX,
            scroll: rail.current?.scrollLeft || 0,
            last: event.clientX,
            time: performance.now(),
            velocity: 0,
            moved: false,
          };
        }}
        onPointerMove={(event) => {
          if (flat || !event.buttons) return;
          if (Math.abs(event.clientX - drag.current.start) > 7) {
            drag.current.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          if (drag.current.moved && rail.current) {
            const now = performance.now();
            drag.current.velocity =
              (drag.current.last - event.clientX) /
              Math.max(1, now - drag.current.time);
            rail.current.scrollLeft =
              drag.current.scroll + (drag.current.start - event.clientX) * 1.45;
            drag.current.last = event.clientX;
            drag.current.time = now;
          }
        }}
        onPointerUp={(event) => {
          if (flat || !drag.current.moved) return;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
          const end =
            (rail.current?.scrollLeft || 0) + drag.current.velocity * 120;
          go(Math.round(end / STEP));
        }}
        onPointerCancel={() => {
          drag.current.moved = false;
        }}
      >
        {projects.map((project, index) => (
          <Link
            ref={(element) => {
              cards.current[index] = element;
            }}
            key={project.slug}
            href={`/projects/${project.slug}`}
            className="project-card"
            style={
              flat
                ? undefined
                : {
                    transform: `translate(-50%, -50%) translateX(${(index - active) * 420}px)`,
                    visibility:
                      Math.abs(index - active) < 3 ? "visible" : "hidden",
                  }
            }
            onClick={(event) => {
              if (!flat && drag.current.moved) {
                event.preventDefault();
                drag.current.moved = false;
              }
            }}
            tabIndex={flat || index === active ? 0 : -1}
            aria-label={`Explore ${project.title}`}
          >
            <div
              className="project-cover"
              style={{ backgroundColor: `${project.accent}20` }}
            >
              <Image
                src={project.image || `/projects/${project.slug}.png`}
                alt={`${project.title} project cover`}
                fill
                sizes="(max-width: 700px) 280px, 420px"
                draggable={false}
                className="project-image"
              />
              <span className="project-open">
                <ArrowUpRight size={19} />
              </span>
            </div>
            <div className="project-card-copy">
              <h3>{project.title}</h3>
            </div>
          </Link>
        ))}
      </div>
      {!flat && (
        <div className="horizontal-gallery-controls">
          <button
            className="icon-control"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label="Previous project"
          >
            <ArrowLeft size={20} />
          </button>
          <div
            ref={rail}
            className="horizontal-project-scroll"
            aria-label="Horizontal project scroll"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                go(active + (event.key === "ArrowRight" ? 1 : -1));
              }
            }}
            onScroll={(event) => {
              const index = event.currentTarget.scrollLeft / STEP;
              target.current = index;
              setActive(Math.min(count - 1, Math.round(index)));
            }}
          >
            <div style={{ width: `calc(100% + ${(count - 1) * STEP}px)` }} />
          </div>
          <button
            className="icon-control"
            onClick={() => go(active + 1)}
            disabled={active === count - 1}
            aria-label="Next project"
          >
            <ArrowRight size={20} />
          </button>
        </div>
      )}
    </section>
  );
}
