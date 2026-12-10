"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Move = { axis: "x" | "y" | "z"; layer: number; direction: number };
const SCRAMBLE: Move[] = [
  { axis: "x", layer: 1, direction: 1 },
  { axis: "y", layer: 0, direction: -1 },
  { axis: "z", layer: 1, direction: 1 },
  { axis: "x", layer: -1, direction: -1 },
  { axis: "y", layer: 1, direction: 1 },
  { axis: "z", layer: -1, direction: 1 },
];
function Cube({
  onProgress,
  onSolved,
}: {
  onProgress: (progress: number) => void;
  onSolved: () => void;
}) {
  const animationTime = useRef(0);
  const completed = useRef(false);
  const model = useMemo(() => {
    const root = new THREE.Group();
    const turn = new THREE.Group();
    root.add(turn);
    const geometry = new RoundedBoxGeometry(0.94, 0.94, 0.94, 2, 0.07);
    const sticker = new THREE.PlaneGeometry(0.77, 0.77);
    const black = new THREE.MeshStandardMaterial({
      color: "#101615",
      metalness: 0.25,
      roughness: 0.3,
    });
    const colors = [
      "#d3493f",
      "#f6a546",
      "#f5f4e9",
      "#e6cf4b",
      "#a9da67",
      "#5195c6",
    ].map(
      (color) =>
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.28,
          metalness: 0.08,
        }),
    );
    const cubes: THREE.Group[] = [];
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          const cube = new THREE.Group();
          cube.position.set(x, y, z);
          cube.add(new THREE.Mesh(geometry, black));
          const faces = [
            {
              show: x === 1,
              pos: [0.478, 0, 0],
              rot: [0, Math.PI / 2, 0],
              color: 0,
            },
            {
              show: x === -1,
              pos: [-0.478, 0, 0],
              rot: [0, -Math.PI / 2, 0],
              color: 1,
            },
            {
              show: y === 1,
              pos: [0, 0.478, 0],
              rot: [-Math.PI / 2, 0, 0],
              color: 2,
            },
            {
              show: y === -1,
              pos: [0, -0.478, 0],
              rot: [Math.PI / 2, 0, 0],
              color: 3,
            },
            { show: z === 1, pos: [0, 0, 0.478], rot: [0, 0, 0], color: 4 },
            {
              show: z === -1,
              pos: [0, 0, -0.478],
              rot: [0, Math.PI, 0],
              color: 5,
            },
          ];
          for (const face of faces)
            if (face.show) {
              const plane = new THREE.Mesh(sticker, colors[face.color]);
              plane.position.fromArray(face.pos);
              plane.rotation.set(face.rot[0], face.rot[1], face.rot[2]);
              cube.add(plane);
            }
          root.add(cube);
          cubes.push(cube);
        }
    for (const move of SCRAMBLE) {
      const axis = new THREE.Vector3(
        move.axis === "x" ? 1 : 0,
        move.axis === "y" ? 1 : 0,
        move.axis === "z" ? 1 : 0,
      );
      const matrix = new THREE.Matrix4().makeRotationAxis(
        axis,
        (move.direction * Math.PI) / 2,
      );
      for (const cube of cubes)
        if (Math.round(cube.position[move.axis]) === move.layer) {
          cube.applyMatrix4(matrix);
          cube.position.set(
            Math.round(cube.position.x),
            Math.round(cube.position.y),
            Math.round(cube.position.z),
          );
        }
    }
    return {
      root,
      turn,
      cubes,
      initial: cubes.map((cube) => ({
        position: cube.position.clone(),
        quaternion: cube.quaternion.clone(),
      })),
      geometry,
      sticker,
      black,
      colors,
    };
  }, []);
  useEffect(
    () => () => {
      model.geometry.dispose();
      model.sticker.dispose();
      model.black.dispose();
      model.colors.forEach((material) => material.dispose());
    },
    [model],
  );
  useFrame((_, delta) => {
    if (completed.current) return;
    animationTime.current += Math.min(delta, 0.05);
    const elapsed = Math.max(0, animationTime.current - 0.35);
    const finished = Math.min(6, Math.floor(elapsed / 0.43));
    model.cubes.forEach((cube, i) => {
      cube.position.copy(model.initial[i].position);
      cube.quaternion.copy(model.initial[i].quaternion);
    });
    for (let i = 0; i < Math.min(6, finished + 1); i++) {
      const move = SCRAMBLE[5 - i];
      const fraction =
        i < finished ? 1 : Math.min(1, (elapsed - i * 0.43) / 0.34);
      const eased = fraction * fraction * (3 - 2 * fraction);
      const axis = new THREE.Vector3(
        move.axis === "x" ? 1 : 0,
        move.axis === "y" ? 1 : 0,
        move.axis === "z" ? 1 : 0,
      );
      const matrix = new THREE.Matrix4().makeRotationAxis(
        axis,
        ((-move.direction * Math.PI) / 2) * eased,
      );
      for (const cube of model.cubes)
        if (Math.round(cube.position[move.axis]) === move.layer) {
          cube.applyMatrix4(matrix);
          if (fraction === 1)
            cube.position.set(
              Math.round(cube.position.x),
              Math.round(cube.position.y),
              Math.round(cube.position.z),
            );
        }
    }
    onProgress(Math.min(1, elapsed / (6 * 0.43)));
    if (finished === 6) {
      completed.current = true;
      onProgress(1);
      onSolved();
    }
  });
  return (
    <group rotation={[0.38, -0.55, -0.1]}>
      <primitive object={model.root} />
    </group>
  );
}
export default function RubikLoader(props: {
  onProgress: (progress: number) => void;
  onSolved: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 9], fov: 38 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 6, 8]} intensity={3} />
      <directionalLight position={[-5, -2, 3]} intensity={1} />
      <Cube {...props} />
    </Canvas>
  );
}
