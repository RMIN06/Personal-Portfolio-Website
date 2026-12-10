"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useExperience } from "@/components/experience-settings";
type Props = Omit<React.ComponentProps<"div">, "children"> & {
  children: (active: boolean) => React.ReactNode;
  fallback: React.ReactNode;
};
export function PhysicsViewport({
  children,
  fallback,
  className = "",
  ...props
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(false);
  const [supported, setSupported] = useState(false);
  const { reduced } = useExperience();
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    const hasWebgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setReady(true);
        setActive(entry.isIntersecting);
        setSupported(hasWebgl);
      },
      { rootMargin: "150px" },
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={root} className={className} {...props}>
      {!reduced && supported && ready ? (
        <Suspense fallback={fallback}>{children(active)}</Suspense>
      ) : (
        fallback
      )}
    </div>
  );
}
