"use client";
import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  Environment,
  Html,
  Lightformer,
  OrthographicCamera,
} from "@react-three/drei";
import {
  Physics,
  RigidBody,
  CuboidCollider,
  BallCollider,
  type RapierRigidBody,
} from "@react-three/rapier";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { physicalSkills } from "@/lib/physical-skills";
import { TechHardware } from "./tech-hardware";

type Signals = { impulses: RefObject<number[]>; reset: RefObject<number> };
function SkillObject({
  index,
  impulses,
  reset,
  width,
  height,
}: Signals & { index: number; width: number; height: number }) {
  const body = useRef<RapierRigidBody>(null!);
  const { gl, camera, size } = useThree();
  const label = useRef<THREE.Group>(null);
  const last = useRef(0);
  const lastReset = useRef(0);
  const drag = useRef({
    active: false,
    offset: new THREE.Vector3(),
    point: new THREE.Vector3(),
    previous: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    plane: new THREE.Plane(),
    moved: false,
    clientX: 0,
    clientY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    dom: false,
    pointer: new THREE.Vector2(),
  });
  const home = useMemo(() => {
    const angle = index * 2.399963 + 0.6;
    const radius = Math.sqrt((index + 0.7) / physicalSkills.length);
    return new THREE.Vector3(
      Math.cos(angle) * radius * (width / 2 - 1.7),
      Math.sin(angle) * radius * (height / 2 - 2.2),
      Math.sin(index * 1.7) * 0.45,
    );
  }, [index, width, height]);
  const skill = physicalSkills[index];
  const kind = index % 6;
  useFrame(({ pointer, camera, raycaster }, delta) => {
    if (!body.current) return;
    const dt = Math.min(delta, 0.035);
    if (lastReset.current !== reset.current) {
      body.current.setTranslation(home, true);
      body.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
      lastReset.current = reset.current;
    }
    if (last.current !== impulses.current[index]) {
      body.current.applyImpulse({ x: index % 2 ? -3 : 3, y: 3, z: 0.2 }, true);
      body.current.applyTorqueImpulse({ x: 0.6, y: 0.5, z: 0.9 }, true);
      last.current = impulses.current[index];
    }
    const p = body.current.translation();
    if (drag.current.active) {
      raycaster.setFromCamera(
        drag.current.dom ? drag.current.pointer : pointer,
        camera,
      );
      if (
        raycaster.ray.intersectPlane(drag.current.plane, drag.current.point)
      ) {
        drag.current.point.sub(drag.current.offset);
        drag.current.point.clamp(
          new THREE.Vector3(-width / 2 + 1.5, -height / 2 + 1.8, -0.7),
          new THREE.Vector3(width / 2 - 1.5, height / 2 - 1.8, 0.7),
        );
        if (!drag.current.dom) {
          drag.current.velocity
            .copy(drag.current.point)
            .sub(drag.current.previous)
            .divideScalar(Math.max(dt, 0.008))
            .clampLength(0, 15);
        }
        drag.current.previous.copy(drag.current.point);
        const v = body.current.linvel();
        body.current.applyImpulse(
          {
            x: ((drag.current.point.x - p.x) * 75 - v.x * 9) * dt,
            y: ((drag.current.point.y - p.y) * 75 - v.y * 9) * dt,
            z: ((drag.current.point.z - p.z) * 40 - v.z * 7) * dt,
          },
          true,
        );
      }
    } else {
      // Preserve free movement in X/Y; gently retain depth inside the arena.
      body.current.applyImpulse({ x: 0, y: 0, z: -p.z * 0.18 * dt }, false);
    }
    if (label.current)
      label.current.position.set(
        THREE.MathUtils.clamp(p.x, -width / 2 + 1.7, width / 2 - 1.7),
        THREE.MathUtils.clamp(p.y, -height / 2 + 0.55, height / 2 - 0.55),
        2.15,
      );
    if (Math.abs(p.x) > width || Math.abs(p.y) > height || Math.abs(p.z) > 5) {
      body.current.setTranslation(home, true);
      body.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
  });
  const down = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    (event.target as unknown as HTMLElement).setPointerCapture(event.pointerId);
    const position = new THREE.Vector3().copy(body.current.translation());
    drag.current.active = true;
    drag.current.dom = false;
    drag.current.offset.copy(event.point).sub(position);
    drag.current.previous.copy(position);
    drag.current.velocity.set(0, 0, 0);
    drag.current.plane.set(new THREE.Vector3(0, 0, 1), -event.point.z);
    drag.current.clientX = event.clientX;
    drag.current.clientY = event.clientY;
    drag.current.moved = false;
    (event.nativeEvent.target as HTMLElement).style.cursor = "grabbing";
    body.current.wakeUp();
  };
  const up = (event: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active) return;
    event.stopPropagation();
    drag.current.active = false;
    const moved =
      Math.hypot(
        event.clientX - drag.current.clientX,
        event.clientY - drag.current.clientY,
      ) > 7;
    if (moved) body.current.setLinvel(drag.current.velocity, true);
    else {
      body.current.applyImpulse({ x: 0.7, y: 2.5, z: 0.3 }, true);
      body.current.applyTorqueImpulse({ x: 0.3, y: 0.6, z: 0.6 }, true);
    }
    (event.target as unknown as HTMLElement).releasePointerCapture(
      event.pointerId,
    );
    (event.nativeEvent.target as HTMLElement).style.cursor = "grab";
  };
  const pointerAt = (clientX: number, clientY: number) => {
    const bounds = gl.domElement.getBoundingClientRect();
    drag.current.pointer.set(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      (-(clientY - bounds.top) / bounds.height) * 2 + 1,
    );
  };
  const domDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerAt(event.clientX, event.clientY);
    const position = new THREE.Vector3().copy(body.current.translation());
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(drag.current.pointer, camera);
    drag.current.plane.set(new THREE.Vector3(0, 0, 1), -position.z);
    raycaster.ray.intersectPlane(drag.current.plane, drag.current.point);
    drag.current.offset.copy(drag.current.point).sub(position);
    drag.current.previous.copy(position);
    drag.current.velocity.set(0, 0, 0);
    drag.current.active = true;
    drag.current.dom = true;
    drag.current.lastX = event.clientX;
    drag.current.lastY = event.clientY;
    drag.current.lastTime = performance.now();
    drag.current.clientX = event.clientX;
    drag.current.clientY = event.clientY;
    event.currentTarget.style.cursor = "grabbing";
    body.current.wakeUp();
  };
  const domUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    event.stopPropagation();
    drag.current.active = false;
    if (
      Math.hypot(
        event.clientX - drag.current.clientX,
        event.clientY - drag.current.clientY,
      ) > 7
    ) {
      const releaseVelocity = drag.current.velocity.clone();
      if (performance.now() - drag.current.lastTime > 300)
        releaseVelocity.copy(body.current.linvel());
      releaseVelocity.multiplyScalar(2.4).clampLength(0, 14);
      body.current.setLinvel(releaseVelocity, true);
      body.current.applyTorqueImpulse(
        {
          x: releaseVelocity.y * 0.04,
          y: releaseVelocity.x * 0.04,
          z: releaseVelocity.x * 0.035,
        },
        true,
      );
    } else {
      body.current.applyImpulse({ x: 0.8, y: 2.5, z: 0.3 }, true);
      body.current.applyTorqueImpulse({ x: 0.3, y: 0.6, z: 0.6 }, true);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    event.currentTarget.style.cursor = "grab";
  };
  return (
    <>
      <RigidBody
        ref={body}
        position={[home.x, home.y, home.z]}
        rotation={[0.28, -0.3, Math.sin(index * 3) * 0.35]}
        colliders={false}
        linearDamping={0.22}
        angularDamping={0.6}
        restitution={0.72}
        friction={0.4}
        ccd
      >
        {kind === 1 ? (
          <CuboidCollider args={[1.18, 0.46, 0.2]} mass={0.8} />
        ) : kind === 2 ? (
          <CuboidCollider args={[1.05, 0.45, 0.27]} mass={0.7} />
        ) : (
          <BallCollider args={[kind === 0 ? 1 : 0.91]} mass={1} />
        )}
        <group
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerOver={(event) => {
            (event.nativeEvent.target as HTMLElement).style.cursor = "grab";
          }}
          onPointerOut={(event) => {
            if (!drag.current.active)
              (event.nativeEvent.target as HTMLElement).style.cursor = "auto";
          }}
        >
          <TechHardware kind={kind} />
        </group>
      </RigidBody>
      <group ref={label} position={[home.x, home.y, 2.15]}>
        <Html center zIndexRange={[8, 0]} style={{ pointerEvents: "none" }}>
          <div
            className="hardware-anchor"
            style={{
              width: Math.max(
                48,
                ((kind === 1 ? 2.5 : 2) * size.width) / width,
              ),
              height: Math.max(
                48,
                ((kind === 1 ? 1.2 : 2) * size.width) / width,
              ),
            }}
          >
            <div
              className="hardware-grab-target"
              data-grab-skill={skill.name}
              onPointerDown={domDown}
              onPointerMove={(event) => {
                if (!drag.current.active) return;
                if (
                  Math.hypot(
                    event.clientX - drag.current.lastX,
                    event.clientY - drag.current.lastY,
                  ) < 0.2
                )
                  return;
                pointerAt(event.clientX, event.clientY);
                const now = performance.now();
                const dt = Math.max(
                  0.008,
                  (now - drag.current.lastTime) / 1000,
                );
                drag.current.velocity
                  .set(
                    (((event.clientX - drag.current.lastX) / size.width) *
                      width) /
                      dt,
                    ((-(event.clientY - drag.current.lastY) / size.height) *
                      height) /
                      dt,
                    0,
                  )
                  .clampLength(0, 15);
                drag.current.lastX = event.clientX;
                drag.current.lastY = event.clientY;
                drag.current.lastTime = now;
              }}
              onPointerUp={domUp}
              onPointerCancel={domUp}
            />
            <span className="hardware-label" data-skill-name={skill.name}>
              {skill.name}
            </span>
          </div>
        </Html>
      </group>
    </>
  );
}
function Scene({ impulses, reset, active }: Signals & { active: boolean }) {
  const { size } = useThree();
  const width = size.width < 650 ? 11.5 : 24;
  const height = (size.height / size.width) * width;
  return (
    <>
      <OrthographicCamera
        makeDefault
        position={[0, 0, 25]}
        zoom={size.width / width}
      />
      <ambientLight intensity={0.8} />
      <directionalLight position={[-3, 6, 9]} intensity={2.5} />
      <directionalLight position={[5, -3, 4]} intensity={1} color="#d9ffbc" />
      <Environment resolution={64}>
        <Lightformer intensity={4} position={[-4, 4, 5]} scale={[5, 3, 1]} />
        <Lightformer intensity={3} position={[5, 0, 3]} scale={[2, 8, 1]} />
      </Environment>
      <Physics
        gravity={[0, 0, 0]}
        timeStep={1 / 60}
        paused={!active}
        updateLoop="independent"
      >
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider
            position={[-width / 2 - 0.1, 0, 0]}
            args={[0.2, height, 4]}
          />
          <CuboidCollider
            position={[width / 2 + 0.1, 0, 0]}
            args={[0.2, height, 4]}
          />
          <CuboidCollider
            position={[0, -height / 2 - 0.1, 0]}
            args={[width, 0.2, 4]}
          />
          <CuboidCollider
            position={[0, height / 2 + 0.1, 0]}
            args={[width, 0.2, 4]}
          />
          <CuboidCollider
            position={[0, 0, -1.8]}
            args={[width, height, 0.15]}
          />
          <CuboidCollider position={[0, 0, 1.8]} args={[width, height, 0.15]} />
        </RigidBody>
        {physicalSkills.map((skill, index) => (
          <SkillObject
            key={skill.name}
            index={index}
            impulses={impulses}
            reset={reset}
            width={width}
            height={height}
          />
        ))}
      </Physics>
    </>
  );
}
export function SkillsPhysics({
  impulses,
  reset,
  active,
}: Signals & { active: boolean }) {
  return (
    <div className="skills-canvas">
      <Canvas
        frameloop={active ? "always" : "demand"}
        orthographic
        camera={{ position: [0, 0, 25], zoom: 50 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
        style={{ touchAction: "pan-y" }}
      >
        <Scene impulses={impulses} reset={reset} active={active} />
      </Canvas>
    </div>
  );
}
