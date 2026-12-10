"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useExperience } from "@/components/experience-settings";
const Sculpture = dynamic(() => import("./sculpture"), { ssr: false });
export function InteractiveObject({ className = "" }: { className?: string }) {
  const root = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [supported, setSupported] = useState(false);
  const [impulse, setImpulse] = useState(0);
  const { reduced } = useExperience();
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const hasWebgl = !!canvas.getContext("webgl2");
    canvas
      .getContext("webgl2")
      ?.getExtension("WEBGL_lose_context")
      ?.loseContext();
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        setSupported(hasWebgl);
      },
      { rootMargin: "100px" },
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  return (
    <button
      ref={root}
      className={`interactive-object ${className}`}
      onClick={() => setImpulse((value) => value + 1)}
      aria-label="Spin the 3D chrome sculpture"
      disabled={reduced || !supported}
    >
      {visible && supported && !reduced ? (
        <Sculpture impulse={impulse} />
      ) : (
        <span className="sculpture-fallback" aria-hidden="true">
          ✳
        </span>
      )}
      <span className="object-caption">
        {reduced || !supported ? "A different perspective" : "Give it a spin ↗"}
      </span>
    </button>
  );
}
