"use client";
import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as THREE from "three";

function Block({
  size,
  position = [0, 0, 0],
  color = "#272b2d",
  metal = 0.6,
  radius = 0.05,
}: {
  size: [number, number, number];
  position?: [number, number, number];
  color?: string;
  metal?: number;
  radius?: number;
}) {
  return (
    <RoundedBox args={size} position={position} radius={radius} smoothness={2}>
      <meshStandardMaterial color={color} metalness={metal} roughness={0.28} />
    </RoundedBox>
  );
}
type BoxPart = {
  size: [number, number, number];
  position: [number, number, number];
  rotation?: [number, number, number];
};
function MetalBoxes({ parts, color }: { parts: BoxPart[]; color: string }) {
  const geometry = useMemo(() => {
    const boxes = parts.map((part) => {
      const box = new THREE.BoxGeometry(...part.size);
      if (part.rotation) {
        box.rotateX(part.rotation[0]);
        box.rotateY(part.rotation[1]);
        box.rotateZ(part.rotation[2]);
      }
      box.translate(...part.position);
      return box;
    });
    const merged = mergeGeometries(boxes);
    boxes.forEach((box) => box.dispose());
    return merged;
  }, [parts]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} metalness={0.88} roughness={0.28} />
    </mesh>
  );
}
function Processor() {
  const pins: BoxPart[] = [];
  for (let i = 0; i < 12; i++)
    for (const side of [-1, 1]) {
      pins.push(
        {
          size: [0.2, 0.043, 0.06],
          position: [side * 0.84, (i - 5.5) * 0.115, -0.025],
        },
        {
          size: [0.043, 0.2, 0.06],
          position: [(i - 5.5) * 0.115, side * 0.84, -0.025],
        },
      );
    }
  return (
    <group>
      <Block size={[1.6, 1.6, 0.12]} color="#174e40" metal={0.2} />
      <Block
        size={[1.25, 1.25, 0.22]}
        position={[0, 0, 0.14]}
        color="#b8bdc1"
        metal={0.95}
        radius={0.09}
      />
      <Block
        size={[0.68, 0.68, 0.03]}
        position={[0, 0, 0.265]}
        color="#6f7e83"
        metal={0.9}
      />
      <MetalBoxes parts={pins} color="#d3b470" />
    </group>
  );
}
function Memory() {
  const contacts: BoxPart[] = Array.from({ length: 18 }, (_, i) => ({
    size: [0.075, 0.23, 0.025],
    position: [(i - 8.5) * 0.115, -0.37, 0.06],
  }));
  return (
    <group>
      <Block size={[2.3, 0.85, 0.095]} color="#185341" metal={0.15} />
      {[-0.8, -0.27, 0.27, 0.8].map((x) => (
        <Block
          key={x}
          size={[0.42, 0.47, 0.14]}
          position={[x, 0.07, 0.105]}
          color="#15191b"
          metal={0.3}
        />
      ))}
      <MetalBoxes parts={contacts} color="#ccad62" />
    </group>
  );
}
function Drive() {
  return (
    <group rotation={[0, 0, -0.3]}>
      <Block
        size={[1.35, 0.7, 0.34]}
        position={[-0.25, 0, 0]}
        color="#a9b2b5"
        metal={0.96}
        radius={0.1}
      />
      <Block
        size={[0.55, 0.56, 0.23]}
        position={[0.68, 0, 0]}
        color="#c8ced0"
        metal={1}
        radius={0.025}
      />
      <mesh position={[0.95, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.16, 0.42]} />
        <meshStandardMaterial color="#161a1b" />
      </mesh>
      {[-0.16, 0.16].map((y) => (
        <Block
          key={y}
          size={[0.16, 0.1, 0.015]}
          position={[0.66, y, 0.126]}
          color="#14191b"
          metal={0.2}
          radius={0.01}
        />
      ))}
      <mesh position={[-0.75, 0, 0.18]}>
        <torusGeometry args={[0.12, 0.025, 8, 20]} />
        <meshStandardMaterial color="#5f7175" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}
function Lens() {
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {[
        { radius: 0.8, y: 0, depth: 0.6, color: "#191f22" },
        { radius: 0.84, y: 0.25, depth: 0.11, color: "#78888e" },
        { radius: 0.73, y: -0.31, depth: 0.12, color: "#151b1f" },
      ].map((part, i) => (
        <mesh key={i} position={[0, part.y, 0]}>
          <cylinderGeometry args={[part.radius, part.radius, part.depth, 40]} />
          <meshStandardMaterial
            color={part.color}
            metalness={0.85}
            roughness={0.24}
          />
        </mesh>
      ))}
      <mesh position={[0, -0.39, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.035, 40]} />
        <meshPhysicalMaterial
          color="#264d62"
          metalness={0.75}
          roughness={0.07}
          clearcoat={1}
          iridescence={0.7}
        />
      </mesh>
      <mesh position={[0, -0.412, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.01, 32]} />
        <meshStandardMaterial
          color="#070e14"
          metalness={0.9}
          roughness={0.07}
        />
      </mesh>
      <MetalBoxes
        color="#303a40"
        parts={Array.from({ length: 24 }, (_, i) => ({
          size: [0.025, 0.42, 0.07],
          position: [
            Math.cos((i * Math.PI) / 12) * 0.79,
            0,
            Math.sin((i * Math.PI) / 12) * 0.79,
          ],
          rotation: [0, (-i * Math.PI) / 12, 0],
        }))}
      />
    </group>
  );
}
function Fan() {
  return (
    <group>
      <mesh>
        <torusGeometry args={[0.84, 0.11, 12, 48]} />
        <meshStandardMaterial
          color="#6a7578"
          metalness={0.95}
          roughness={0.23}
        />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 7]}>
          <mesh position={[0, 0.46, 0]} rotation={[0.15, 0.2, -0.5]}>
            <capsuleGeometry args={[0.14, 0.5, 3, 8]} />
            <meshStandardMaterial
              color="#202a30"
              metalness={0.65}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.23, 24]} />
        <meshStandardMaterial
          color="#a6b4b7"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}
function Cable() {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.8, -0.6, 0),
        new THREE.Vector3(-0.95, 0.5, 0.1),
        new THREE.Vector3(0, 0.85, -0.05),
        new THREE.Vector3(0.8, 0.3, 0.05),
        new THREE.Vector3(0.4, -0.5, 0.1),
      ]),
    [],
  );
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 40, 0.095, 8, false]} />
        <meshStandardMaterial
          color="#283639"
          metalness={0.3}
          roughness={0.65}
        />
      </mesh>
      <group position={[-0.8, -0.7, 0]} rotation={[0, 0, -0.25]}>
        <Block size={[0.43, 0.5, 0.23]} color="#353f43" />
        <Block
          size={[0.35, 0.3, 0.16]}
          position={[0, -0.35, 0]}
          color="#b9c3c6"
          metal={0.97}
        />
      </group>
      <group position={[0.4, -0.68, 0.1]} rotation={[0, 0, -0.3]}>
        <Block size={[0.38, 0.43, 0.2]} color="#354249" />
        <Block
          size={[0.28, 0.25, 0.12]}
          position={[0, -0.3, 0]}
          color="#c0c9ca"
          metal={0.97}
        />
      </group>
    </group>
  );
}
export function TechHardware({ kind }: { kind: number }) {
  const models = [Processor, Memory, Drive, Lens, Fan, Cable];
  const Model = models[kind % models.length];
  return <Model />;
}
