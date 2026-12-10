"use client";
import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  RoundedBox,
  useTexture,
  PerspectiveCamera,
  Html,
} from "@react-three/drei";
import {
  Physics,
  RigidBody,
  BallCollider,
  CuboidCollider,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import Image from "next/image";
import { PhysicsViewport } from "./physics-viewport";
import { useExperience } from "./experience-settings";

function Badge({
  impulse,
}: {
  impulse: React.RefObject<{ sequence: number; x: number; y: number }>;
}) {
  const anchor = useRef<RapierRigidBody>(null!);
  const first = useRef<RapierRigidBody>(null!);
  const second = useRef<RapierRigidBody>(null!);
  const third = useRef<RapierRigidBody>(null!);
  const badge = useRef<RapierRigidBody>(null!);
  const [dragged, setDragged] = useState<THREE.Vector3 | null>(null);
  const lastImpulse = useRef(0);
  const ribbon = useRef<THREE.Mesh>(null);
  const source = useTexture("/images/portrait-enhanced.png");
  const { viewport, size, gl, camera } = useThree();
  const hitGroup = useRef<THREE.Group>(null);
  const stripHit = useRef<THREE.Group>(null);
  const stripTarget = useRef<HTMLDivElement>(null);
  const domDrag = useRef({ active: false, pointer: new THREE.Vector2() });
  const pointRef = useRef(new THREE.Vector3());
  const plane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
    [],
  );
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
    [],
  );
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(33 * 6), 3),
    );
    const uv = new Float32Array(33 * 4);
    const indices = [];
    for (let i = 0; i <= 32; i++) {
      uv.set([0, i / 32, 1, i / 32], i * 4);
      if (i < 32) {
        const k = i * 2;
        indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(indices);
    return g;
  }, []);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 1024;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#20251e";
    c.fillRect(0, 0, 768, 1024);
    c.fillStyle = "#d9ff85";
    c.fillRect(0, 0, 768, 18);
    c.drawImage(source.image as CanvasImageSource, 60, 10, 648, 780);
    c.fillStyle = "#20251e";
    c.fillRect(0, 750, 768, 274);
    c.fillStyle = "#f0f0e8";
    c.font = "bold 68px Arial";
    c.fillText("MUHAMMAD", 46, 834);
    c.fillText("IBRAHIM", 46, 910);
    c.font = "25px Arial";
    c.fillStyle = "#d9ff85";
    c.fillText("DEVELOPER / AI ENGINEER", 49, 971);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [source]);
  const ribbonTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 1024;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#182523";
    context.fillRect(0, 0, 128, 1024);
    for (let y = 0; y < 1024; y += 7) {
      context.strokeStyle = y % 14 ? "#283b33" : "#304237";
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(128, y + 45);
      context.stroke();
    }
    context.strokeStyle = "#b8e878";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(12, 0);
    context.lineTo(12, 1024);
    context.moveTo(116, 0);
    context.lineTo(116, 1024);
    context.stroke();
    context.fillStyle = "#d9ff85";
    context.font = "bold 32px Arial";
    context.textAlign = "center";
    for (let y = 90; y < 1024; y += 220) {
      context.save();
      context.translate(64, y);
      context.rotate(Math.PI / 2);
      context.fillText("MI / SYSTEMS", 0, 10);
      context.restore();
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, []);
  useEffect(
    () => () => {
      texture.dispose();
      ribbonTexture.dispose();
      geometry.dispose();
    },
    [texture, ribbonTexture, geometry],
  );
  useRopeJoint(anchor, first, [[0, 0, 0], [0, 0, 0], 0.8]);
  useRopeJoint(first, second, [[0, 0, 0], [0, 0, 0], 0.8]);
  useRopeJoint(second, third, [[0, 0, 0], [0, 0, 0], 0.8]);
  useSphericalJoint(third, badge, [
    [0, 0, 0],
    [0, 1.14, 0],
  ]);

  useFrame(({ pointer, camera, raycaster }) => {
    if (
      !anchor.current ||
      !first.current ||
      !second.current ||
      !third.current ||
      !badge.current
    )
      return;
    if (lastImpulse.current !== impulse.current.sequence) {
      badge.current.applyImpulse(
        { x: impulse.current.x, y: impulse.current.y, z: 0 },
        true,
      );
      lastImpulse.current = impulse.current.sequence;
    }
    const point = pointRef.current;
    if (dragged) {
      raycaster.setFromCamera(
        domDrag.current.active ? domDrag.current.pointer : pointer,
        camera,
      );
      if (raycaster.ray.intersectPlane(plane, point)) {
        point.sub(dragged);
        const horizontalLimit = Math.max(0.5, viewport.width / 2 - 2.05);
        point.x = THREE.MathUtils.clamp(
          point.x,
          -horizontalLimit,
          horizontalLimit,
        );
        point.y = THREE.MathUtils.clamp(point.y, -0.7, 1.45);
        badge.current.setNextKinematicTranslation(point);
        for (const body of [first, second, third]) body.current.wakeUp();
      }
    }
    if (hitGroup.current)
      hitGroup.current.position.copy(badge.current.translation());
    if (stripHit.current && stripTarget.current) {
      const a = anchor.current.translation();
      const b = third.current.translation();
      stripHit.current.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, 0.1);
      stripTarget.current.style.height = `${(Math.hypot(a.x - b.x, a.y - b.y) * size.height) / viewport.height}px`;
      stripTarget.current.style.transform = `rotate(${-Math.atan2(b.x - a.x, a.y - b.y)}rad)`;
    }
    curve.points[0].copy(anchor.current.translation());
    curve.points[1].copy(first.current.translation());
    curve.points[2].copy(second.current.translation());
    curve.points[3].copy(third.current.translation());
    const positions = geometry.getAttribute(
      "position",
    ) as THREE.BufferAttribute;
    for (let i = 0; i <= 32; i++) {
      const p = curve.getPoint(i / 32);
      const tangent = curve.getTangent(i / 32);
      const length = Math.hypot(tangent.x, tangent.y) || 1;
      const nx = (-tangent.y / length) * 0.073;
      const ny = (tangent.x / length) * 0.073;
      positions.setXYZ(i * 2, p.x + nx, p.y + ny, p.z);
      positions.setXYZ(i * 2 + 1, p.x - nx, p.y - ny, p.z);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
    if (!dragged) {
      const rotation = badge.current.rotation();
      const angular = badge.current.angvel();
      badge.current.setAngvel(
        {
          x: angular.x - rotation.x * 0.025,
          y: angular.y - rotation.y * 0.09,
          z: angular.z,
        },
        false,
      );
    }
  });
  const down = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    (event.target as unknown as HTMLElement).setPointerCapture(event.pointerId);
    setDragged(
      event.point
        .clone()
        .sub(new THREE.Vector3().copy(badge.current.translation())),
    );
  };
  const up = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    (event.target as unknown as HTMLElement).releasePointerCapture(
      event.pointerId,
    );
    setDragged(null);
    badge.current.wakeUp();
  };
  const domPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = gl.domElement.getBoundingClientRect();
    domDrag.current.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      (-(event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
  };
  const domDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    domPointer(event);
    domDrag.current.active = true;
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(domDrag.current.pointer, camera);
    const hit = new THREE.Vector3();
    raycaster.ray.intersectPlane(plane, hit);
    setDragged(hit.sub(new THREE.Vector3().copy(badge.current.translation())));
  };
  const domUp = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    domDrag.current.active = false;
    setDragged(null);
    badge.current.wakeUp();
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  };
  return (
    <>
      <RigidBody
        ref={anchor}
        type="fixed"
        position={[0, 3.2, 0]}
        colliders={false}
      />
      <RigidBody
        ref={first}
        position={[0, 2.4, 0]}
        colliders={false}
        linearDamping={3}
        angularDamping={3}
      >
        <BallCollider args={[0.07]} />
      </RigidBody>
      <RigidBody
        ref={second}
        position={[0, 1.6, 0]}
        colliders={false}
        linearDamping={3}
        angularDamping={3}
      >
        <BallCollider args={[0.07]} />
      </RigidBody>
      <RigidBody
        ref={third}
        position={[0, 0.8, 0]}
        colliders={false}
        linearDamping={3}
        angularDamping={3}
      >
        <BallCollider args={[0.07]} />
      </RigidBody>
      <mesh
        ref={ribbon}
        geometry={geometry}
        frustumCulled={false}
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <meshStandardMaterial
          map={ribbonTexture}
          color="#ffffff"
          side={THREE.DoubleSide}
          roughness={0.82}
          metalness={0.1}
        />
      </mesh>
      <RigidBody
        ref={badge}
        position={[0.18, -0.34, 0]}
        type={dragged ? "kinematicPosition" : "dynamic"}
        colliders={false}
        linearDamping={0.8}
        angularDamping={1.8}
      >
        <CuboidCollider args={[0.92, 1.18, 0.07]} mass={1} />
        <group
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerOver={(event) => {
            (event.nativeEvent.target as HTMLElement).style.cursor = "grab";
          }}
          onPointerOut={(event) => {
            (event.nativeEvent.target as HTMLElement).style.cursor = "auto";
          }}
        >
          <RoundedBox args={[2.04, 2.62, 0.25]} radius={0.12} smoothness={4}>
            <meshStandardMaterial
              color="#75878b"
              metalness={0.95}
              roughness={0.21}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.132]}>
            <planeGeometry args={[1.78, 2.36]} />
            <meshBasicMaterial map={texture} toneMapped={false} />
          </mesh>
          <RoundedBox
            args={[1.84, 2.42, 0.035]}
            radius={0.07}
            smoothness={3}
            position={[0, 0, 0.151]}
          >
            <meshPhysicalMaterial
              color="#dbe8e5"
              transparent
              opacity={0.09}
              metalness={0.15}
              roughness={0.08}
              clearcoat={1}
            />
          </RoundedBox>
          {[-1, 1].flatMap((x) =>
            [-1, 1].map((y) => (
              <group key={`${x}-${y}`} position={[x * 0.93, y * 1.2, 0.145]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.035, 0.035, 0.025, 12]} />
                  <meshStandardMaterial
                    color="#c3ced0"
                    metalness={1}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, 0, 0.016]}>
                  <boxGeometry args={[0.04, 0.008, 0.005]} />
                  <meshStandardMaterial color="#303a3b" />
                </mesh>
              </group>
            )),
          )}
          <mesh position={[0, 1.4, 0]}>
            <boxGeometry args={[0.46, 0.2, 0.23]} />
            <meshStandardMaterial
              color="#b0bdbe"
              metalness={1}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 1.32, 0]}>
            <torusGeometry args={[0.11, 0.035, 12, 24]} />
            <meshStandardMaterial
              color="#bec5b5"
              metalness={1}
              roughness={0.2}
            />
          </mesh>
        </group>
      </RigidBody>
      <group ref={stripHit} position={[0, 2, 0.1]}>
        <Html center zIndexRange={[8, 0]} style={{ pointerEvents: "none" }}>
          <div
            ref={stripTarget}
            className="strip-grab-target"
            onPointerDown={domDown}
            onPointerMove={(event) => {
              if (domDrag.current.active) domPointer(event);
            }}
            onPointerUp={domUp}
            onPointerCancel={domUp}
          />
        </Html>
      </group>
      <group ref={hitGroup} position={[0.18, -0.34, 0.3]}>
        <Html center zIndexRange={[9, 0]} style={{ pointerEvents: "none" }}>
          <div
            className="badge-grab-target"
            data-grab-badge="true"
            style={{
              width: (size.width / viewport.width) * 1.95,
              height: (size.height / viewport.height) * 2.5,
            }}
            onPointerDown={domDown}
            onPointerMove={(event) => {
              if (domDrag.current.active) domPointer(event);
            }}
            onPointerUp={domUp}
            onPointerCancel={domUp}
          />
        </Html>
      </group>
    </>
  );
}

export function IdentityCard() {
  const impulse = useRef({ sequence: 0, x: 0, y: 0 });
  const { reduced } = useExperience();
  const fallback = (
    <div className="identity-card-static">
      <span className="static-ribbon" />
      <div>
        <Image
          src="/images/portrait-enhanced.png"
          alt="Muhammad Ibrahim"
          width={180}
          height={270}
        />
        <strong>Muhammad Ibrahim</strong>
      </div>
    </div>
  );
  return (
    <PhysicsViewport
      className="identity-physics"
      fallback={fallback}
      role="group"
      aria-label="Hanging identity card. Drag the badge or ribbon; use arrow keys to swing it."
      onKeyDown={(event) => {
        if (
          reduced ||
          !["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(event.key)
        )
          return;
        event.preventDefault();
        impulse.current = {
          sequence: impulse.current.sequence + 1,
          x:
            event.key === "ArrowLeft" ? -3 : event.key === "ArrowRight" ? 3 : 0,
          y: event.key === "ArrowUp" || event.key === " " ? 4 : 0,
        };
      }}
    >
      {(active) => (
        <>
          <BadgeCanvas impulse={impulse} active={active} />
          {!reduced && (
            <button
              className="card-keyboard-control"
              onClick={() => {
                impulse.current = {
                  sequence: impulse.current.sequence + 1,
                  x: 2.5,
                  y: 1,
                };
              }}
            >
              Swing identity card with arrow keys
            </button>
          )}
        </>
      )}
    </PhysicsViewport>
  );
}
function BadgeWorld({
  impulse,
  active,
}: {
  active: boolean;
  impulse: React.RefObject<{ sequence: number; x: number; y: number }>;
}) {
  const { size, viewport } = useThree();
  const distance = Math.max(7.5, 7.5 / (size.width / size.height));
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.4, distance]} fov={43} />
      <Physics
        gravity={[0, -18, 0]}
        timeStep={1 / 60}
        paused={!active}
        updateLoop="independent"
      >
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider
            position={[-viewport.width / 2 + 0.1, 0, 0]}
            args={[0.12, 8, 4]}
          />
          <CuboidCollider
            position={[viewport.width / 2 - 0.1, 0, 0]}
            args={[0.12, 8, 4]}
          />
          <CuboidCollider position={[0, -2.2, 0]} args={[20, 0.15, 4]} />
          <CuboidCollider position={[0, 3.15, 0]} args={[20, 0.12, 4]} />
          <CuboidCollider position={[0, 0, -1.6]} args={[20, 8, 0.12]} />
          <CuboidCollider position={[0, 0, 1.6]} args={[20, 8, 0.12]} />
        </RigidBody>
        <Badge impulse={impulse} />
      </Physics>
    </>
  );
}

function BadgeCanvas({
  impulse,
  active,
}: {
  active: boolean;
  impulse: React.RefObject<{ sequence: number; x: number; y: number }>;
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "demand"}
      camera={{ position: [0, 0.4, 6.9], fov: 43 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      style={{ touchAction: "pan-y" }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 5, 5]} intensity={2} />
      <Environment resolution={32}>
        <Lightformer intensity={3} position={[0, 4, 3]} scale={[4, 4, 1]} />
      </Environment>
      <BadgeWorld impulse={impulse} active={active} />
    </Canvas>
  );
}
