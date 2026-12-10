"use client";
import { NewtonCradle } from "./newton-cradle";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useExperience } from "./experience-settings";

const loadImage = (src: string) =>
  new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = src;
    if (image.complete) resolve();
  });
export function SiteEntrance({ children }: { children: React.ReactNode }) {
  const overlay = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [clientReady, setClientReady] = useState(false);
  const [assets, setAssets] = useState(0);
  const [progress, setProgress] = useState(0);
  const [solved, setSolved] = useState(false);
  const [done, setDone] = useState(false);
  const { reduced } = useExperience();
  const report = useCallback((tick: number) => setProgress(tick * 25), []);
  const complete = useCallback(() => setSolved(true), []);
  useEffect(() => {
    let alive = true;
    const frame = requestAnimationFrame(() => {
      if (alive) setClientReady(true);
    });
    const tasks = [
      document.fonts.ready,
      loadImage("/images/portrait-enhanced.png"),
      loadImage("/images/portrait-robot.png"),
      import("./skill-orbit"),
      import("./identity-card"),
    ];
    let count = 0;
    tasks.forEach((task) =>
      Promise.resolve(task)
        .catch(() => {})
        .finally(() => {
          count++;
          if (alive) setAssets(Math.round((count / tasks.length) * 100));
        }),
    );
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    if (!solved || assets < 100 || !overlay.current) return;
    let active = true;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        delay: reduced ? 0 : 0.24,
        onComplete: () => {
          if (active) {
            document.documentElement.style.overflow = "";
            setDone(true);
          }
        },
      });
      if (reduced) timeline.to(overlay.current, { opacity: 0, duration: 0.18 });
      else {
        timeline.to(".loader-core", {
          y: -50,
          opacity: 0,
          duration: 0.35,
          ease: "power2.in",
        });
        timeline.to(
          overlay.current,
          {
            yPercent: -110,
            rotation: -4,
            transformOrigin: "100% 0%",
            duration: 1.05,
            ease: "power4.inOut",
          },
          0.1,
        );
        timeline.fromTo(
          content.current,
          { y: 80, skewY: 3, opacity: 0.3 },
          {
            y: 0,
            skewY: 0,
            opacity: 1,
            duration: 1.1,
            ease: "power4.out",
            clearProps: "transform,opacity",
          },
          0.4,
        );
      }
    }, overlay);
    return () => {
      active = false;
      context.revert();
    };
  }, [solved, assets, reduced]);
  return (
    <>
      <div ref={content} className="site-content" inert={clientReady && !done}>
        {children}
      </div>
      {!done && (
        <div
          ref={overlay}
          className="site-preloader"
          role="status"
          aria-label="Preparing portfolio"
        >
          <div className="loader-core">
            <NewtonCradle
              ready={assets === 100}
              reduced={reduced}
              onTick={report}
              onComplete={complete}
            />
            <div className="loader-progress">
              <span>{String(progress).padStart(2, "0")}%</span>
              <div
                role="progressbar"
                aria-label="Portfolio loading progress"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <i style={{ transform: `scaleX(${progress / 100})` }} />
              </div>
            </div>
          </div>
        </div>
      )}
      <noscript>
        <style>
          {
            ".site-preloader{display:none!important}.site-content{transform:none!important;opacity:1!important}"
          }
        </style>
      </noscript>
    </>
  );
}
