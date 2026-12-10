"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
function SculptureMesh({ impulse }: { impulse: number }) {
  const group = useRef<THREE.Group>(null);
  const lastImpulse = useRef(impulse);
  const velocity = useRef(0);
  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;
    if (lastImpulse.current !== impulse) {
      velocity.current += 7;
      lastImpulse.current = impulse;
    }
    velocity.current *= Math.exp(-2.4 * delta);
    group.current.rotation.y +=
      (0.15 + velocity.current) * Math.min(delta, 0.05);
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      pointer.y * 0.3 + 0.3,
      4,
      delta,
    );
    group.current.rotation.z =
      Math.sin(clock.elapsedTime * 0.4) * 0.12 + pointer.x * 0.1;
    group.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.08;
  });
  return (
    <group ref={group}>
      <mesh rotation={[0.4, 0.2, 0]}>
        <torusKnotGeometry args={[0.86, 0.28, 128, 20, 2, 3]} />
        <meshStandardMaterial color="#c9cebf" metalness={1} roughness={0.19} />
      </mesh>
      <mesh rotation={[0.5, 0, 0.8]}>
        <torusGeometry args={[1.3, 0.025, 8, 80]} />
        <meshStandardMaterial
          color="#d9ff85"
          emissive="#b7f34d"
          emissiveIntensity={0.5}
          metalness={0.55}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[1.25, 0.7, 0.2]} rotation={[0.4, 0.4, 0.4]}>
        <boxGeometry args={[0.2, 0.2, 0.2]} />
        <meshStandardMaterial color="#d9ff85" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}
export default function Sculpture({ impulse }: { impulse: number }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.7], fov: 43 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={2.5} />
      <SculptureMesh impulse={impulse} />
      <Environment resolution={64}>
        <Lightformer
          intensity={4}
          color="#ffffff"
          position={[0, 4, 2]}
          scale={[6, 2, 1]}
        />
        <Lightformer
          intensity={3}
          color="#d9ff85"
          position={[-4, 1, 2]}
          scale={[2, 5, 1]}
        />
        <Lightformer
          intensity={4}
          color="#ffffff"
          position={[3, -2, 1]}
          scale={[2, 3, 1]}
        />
      </Environment>
    </Canvas>
  );
}
