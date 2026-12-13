"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useAnimations, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { type AnimationAction, type Group, LoopOnce, LoopRepeat, MathUtils } from "three";
import { SkeletonUtils } from "three-stdlib";
import type { Gesture } from "./script";

const BODY = "/models/model.glb";
// Rotation-only Mixamo clips (idle, look, greet, wave) on the same bone names as the body.
const GESTURES = "/models/gestures.glb";

/** How long each one-off gesture plays before easing back to idle, in seconds. */
const GESTURE_LENGTH: Record<Exclude<Gesture, "idle">, number> = { greet: 4.6, wave: 2.6, look: 4.2 };

// The body is in metres, about 1.85 m tall, with its feet at y = 0; the framings assume that.
const FRAMING = {
  full: { position: [0, 0.97, 3.75] as const, fov: 32 },
  bust: { position: [0, 1.42, 2.0] as const, fov: 32 },
};

export type StageProps = {
  framing: keyof typeof FRAMING;
  gesture: Gesture;
  /** Change this to replay the gesture. */
  cue: number;
  /** Turn on the y axis, in radians; negative faces the left of the screen. */
  facing?: number;
};

function Avatar({ gesture, cue, facing = 0 }: Omit<StageProps, "framing">) {
  const group = useRef<Group>(null);
  const body = useGLTF(BODY);
  const { animations } = useGLTF(GESTURES);

  // Skinned meshes must be cloned together with their skeleton.
  const model = useMemo(() => SkeletonUtils.clone(body.scene), [body.scene]);

  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    const idle = actions.idle;
    if (!idle) return;
    idle.reset().fadeIn(0.4).play();
    if (gesture === "idle") return;

    const action: AnimationAction | null = actions[gesture];
    if (!action) return;
    action.reset();
    if (gesture === "wave") action.setLoop(LoopRepeat, Infinity);
    else action.setLoop(LoopOnce, 1);
    // three.js actions are mutable objects by design.
    // eslint-disable-next-line react-hooks/immutability
    action.clampWhenFinished = true;
    action.crossFadeFrom(idle, 0.35, true).play();

    const back = window.setTimeout(() => {
      idle.reset().play();
      idle.crossFadeFrom(action, 0.6, true);
    }, GESTURE_LENGTH[gesture] * 1000);

    return () => {
      window.clearTimeout(back);
      action.fadeOut(0.3);
    };
  }, [actions, gesture, cue]);

  // Ease towards the requested facing rather than snapping.
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y = MathUtils.damp(group.current.rotation.y, facing, 4, delta);
  });

  return (
    <group ref={group}>
      <primitive object={model} />
    </group>
  );
}

export default function AvatarStage({ framing, ...avatar }: StageProps) {
  const { position, fov } = FRAMING[framing];
  return (
    <Canvas camera={{ position: [...position], rotation: [0, 0, 0], fov }} dpr={[1, 2]} aria-hidden>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 2]} intensity={1} />
      <Suspense fallback={null}>
        <Avatar {...avatar} />
        <Environment preset="studio" />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(BODY);
useGLTF.preload(GESTURES);
