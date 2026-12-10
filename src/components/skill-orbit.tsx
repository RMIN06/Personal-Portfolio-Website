"use client";
import type { CSSProperties } from "react";
import { physicalSkills } from "@/lib/physical-skills";
type Props = {
  active?: boolean;
  selected: number | null;
  onSelect: (index: number) => void;
};
export function SkillOrbit({ selected, onSelect }: Props) {
  const mobilePositions = [
    [30, 42],
    [70, 42],
    [70, 58],
    [30, 58],
    [50, 23],
    [80, 30],
    [80, 70],
    [50, 77],
    [20, 70],
    [20, 30],
    [50, 4],
    [79, 13],
    [85, 50],
    [79, 87],
    [50, 96],
    [21, 87],
    [15, 50],
    [21, 13],
  ];
  return (
    <div className="flat-orbit" aria-label="Skills around Developer">
      <div className="flat-orbit-ring ring-inner" aria-hidden="true" />
      <div className="flat-orbit-ring ring-middle" aria-hidden="true" />
      <div className="flat-orbit-ring ring-outer" aria-hidden="true" />
      <span className="flat-orbit-core">Developer</span>
      {physicalSkills.map((skill, index) => {
        const ring = index < 4 ? 0 : index < 10 ? 1 : 2;
        const local = index - [0, 4, 10][ring];
        const a = (local / [4, 6, 8][ring]) * Math.PI * 2 + ring * 0.28;
        const x = 50 + Math.cos(a) * [20, 31, 39][ring];
        const y = 50 + Math.sin(a) * [16, 30, 44][ring];
        return (
          <button
            key={skill.name}
            className="flat-skill"
            data-skill-index={index}
            aria-pressed={selected === index}
            aria-controls="skill-description"
            onClick={() => onSelect(index)}
            style={
              {
                "--skill-x": `${x}%`,
                "--mobile-x": `${mobilePositions[index][0]}%`,
                "--mobile-y": `${mobilePositions[index][1]}%`,
                "--skill-y": `${y}%`,
                "--skill-color": skill.color,
              } as CSSProperties
            }
          >
            <i aria-hidden="true" />
            {skill.name}
          </button>
        );
      })}
    </div>
  );
}
