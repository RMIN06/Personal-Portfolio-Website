"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/media";
const ExperienceContext = createContext({ reduced: false, toggle: () => {} });
export function ExperienceSettings({
  children,
}: {
  children: React.ReactNode;
}) {
  const systemReduced = usePrefersReducedMotion();
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const reduced = motionOverride ?? systemReduced;
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  }, [reduced]);
  return (
    <ExperienceContext.Provider
      value={{ reduced, toggle: () => setMotionOverride(!reduced) }}
    >
      <MotionConfig reducedMotion={reduced ? "always" : "never"}>
        {children}
      </MotionConfig>
    </ExperienceContext.Provider>
  );
}
export const useExperience = () => useContext(ExperienceContext);
