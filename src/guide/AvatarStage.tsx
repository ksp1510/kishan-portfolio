"use client";
/* eslint-disable react-hooks/immutability -- three.js mixers and actions are mutable objects by design: they are driven by assignment, outside React state. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useAnimations, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { type Bone, Euler, type Group, LoopOnce, LoopRepeat, MathUtils, Quaternion } from "three";
import { SkeletonUtils } from "three-stdlib";
import { createBlend } from "./blend";
import { mirrorClip } from "./mirror";
import type { Gesture } from "./script";

// A smaller copy of model.glb, made by `npm run model`; it looks the same.
export const BODY = "/models/avatar.v1.glb";
// Rotation-only Mixamo clips (idle, look, greet, wave) on the same bone names as the body.
export const GESTURES = "/models/gestures.glb";

/** How long each one-off gesture holds before blending back to idle, in seconds. */
export const GESTURE_LENGTH: Record<Exclude<Gesture, "idle">, number> = { greet: 4.6, wave: 2.6, look: 4.2, "look-left": 4.2 };
/** Blend times from MASTER.md: a gesture comes in over 450ms and goes back to idle over 600ms. */
const BLEND_IN = 0.45;
const BLEND_OUT = 0.6;

/** A second copy of each clip, so a gesture can blend into itself when it is asked for again. */
const again = (name: string) => `${name}-again`;

/** Whether he has greeted the visitor since the page loaded; the stage itself comes and goes. */
let greeted = false;

/** Attentive: how far the head (and a little of the upper body) turns toward the pointer. */
const FOLLOW = {
  headYaw: MathUtils.degToRad(20),
  headPitch: MathUtils.degToRad(10),
  spineYaw: MathUtils.degToRad(6),
  /** Damping rate: higher settles faster (about 0.4s here). */
  lambda: 7,
};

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
  /** Greet only if he has not greeted since the page loaded; otherwise stay idle. */
  greetOnce?: boolean;
  /** Turn on the y axis, in radians; negative faces the left of the screen. */
  facing?: number;
};

/** Phones and small screens: less to draw. */
export function isLightDevice() {
  return window.matchMedia("(max-width: 640px), (pointer: coarse)").matches;
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Where the pointer is, relative to the avatar's canvas: x and y from -1 to 1 across the
 * viewport, or null when there is no mouse or pen over the page (touch screens, pointer gone).
 */
function usePointerTarget(canvasRef: React.RefObject<HTMLDivElement | null>) {
  const target = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.2; // roughly where the face is
      target.current = {
        x: MathUtils.clamp((e.clientX - cx) / (window.innerWidth / 2), -1, 1),
        y: MathUtils.clamp((e.clientY - cy) / (window.innerHeight / 2), -1, 1),
      };
    };
    const onLeave = () => (target.current = null);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [canvasRef]);
  return target;
}

/**
 * Turns a bone by an offset on top of whatever pose the clips give it. The mixer only writes a
 * bone when its animated value changes, so on a held pose (or a zero-length frame) the bone still
 * carries last frame's offset: remember the clip's own pose and always build on that.
 */
function poseOffset(bone: Bone | undefined) {
  const base = new Quaternion();
  const written = new Quaternion();
  let applied = false;
  return (offset: Quaternion) => {
    if (!bone) return;
    if (!applied || !bone.quaternion.equals(written)) base.copy(bone.quaternion);
    bone.quaternion.copy(base).multiply(offset);
    written.copy(bone.quaternion);
    applied = true;
  };
}

function Avatar({
  gesture,
  cue,
  greetOnce = false,
  facing = 0,
  pointer,
  onReady,
}: Omit<StageProps, "framing"> & { pointer: React.RefObject<{ x: number; y: number } | null>; onReady: () => void }) {
  const group = useRef<Group>(null);
  const body = useGLTF(BODY);
  const { animations } = useGLTF(GESTURES);
  const reduced = useMemo(() => prefersReducedMotion(), []);

  // Skinned meshes must be cloned together with their skeleton. The model's look is untouched.
  const model = useMemo(() => SkeletonUtils.clone(body.scene), [body.scene]);
  const turnBy = useMemo(() => {
    const find = (name: string) => model.getObjectByName(name) as Bone | undefined;
    return { head: poseOffset(find("Head")), spine: poseOffset(find("Spine2")) };
  }, [model]);

  const clips = useMemo(() => {
    const look = animations.find((clip) => clip.name === "look");
    const all = look ? [...animations, mirrorClip(look, "look-left")] : animations;
    return [
      ...all,
      ...all.map((clip) => {
        const copy = clip.clone();
        copy.name = again(clip.name);
        return copy;
      }),
    ];
  }, [animations]);
  const { actions, mixer } = useAnimations(clips, group);

  const blend = useRef<ReturnType<typeof createBlend> | null>(null);
  /** The one-off gesture playing now, and for how long, to know when to blend back. */
  const playing = useRef<Exclude<Gesture, "idle"> | null>(null);
  const held = useRef(0);

  // Idle starts once and never restarts: gestures blend over it and back, so the weights always
  // add up to one and the body never sags toward its rest pose.
  useEffect(() => {
    const idle = actions.idle;
    if (!idle) return;
    idle.reset().setLoop(LoopRepeat, Infinity).play();
    blend.current = createBlend(idle);
    playing.current = null;
    if (reduced) {
      // Reduced motion: hold the idle pose still.
      mixer.update(0);
      mixer.timeScale = 0;
    }
    onReady();
  }, [actions, mixer, reduced, onReady]);

  useEffect(() => {
    if (reduced) return;
    const idle = actions.idle;
    const b = blend.current;
    if (!idle || !b) return;
    if (gesture === "idle" || (gesture === "greet" && greetOnce && greeted)) {
      b.to(idle, BLEND_OUT);
      playing.current = null;
      return;
    }
    // Asked again while it is still coming in: it is already doing that.
    if (playing.current === gesture && held.current < BLEND_IN) return;
    const first = actions[gesture];
    const second = actions[again(gesture)];
    if (!first || !second) return;
    // Start whichever copy shows least, so rewinding it cannot be seen.
    const next = b.weightOf(first) <= b.weightOf(second) ? first : second;
    next.reset().setLoop(gesture === "wave" ? LoopRepeat : LoopOnce, gesture === "wave" ? Infinity : 1);
    next.clampWhenFinished = true;
    next.setEffectiveTimeScale(1).play();
    b.to(next, BLEND_IN);
    playing.current = gesture;
    held.current = 0;
  }, [actions, gesture, cue, greetOnce, reduced]);

  // Held still, the stage only draws when asked: enough frames for the light to bake and settle.
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (reduced) invalidate(10);
  }, [reduced, facing, invalidate]);

  const yaw = useRef(0);
  const pitch = useRef(0);
  const turn = useMemo(() => ({ euler: new Euler(), q: new Quaternion() }), []);

  // Runs after useAnimations' own frame callback, so these offsets sit on top of the clip's pose.
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    if (reduced) {
      g.rotation.y = facing;
      return;
    }
    g.rotation.y = MathUtils.damp(g.rotation.y, facing, 4, delta);

    // A finished one-off gesture blends back to idle.
    const idle = actions.idle;
    const name = playing.current;
    if (idle && name) {
      held.current += delta;
      if (name === "greet" && held.current >= BLEND_IN) greeted = true;
      if (held.current >= GESTURE_LENGTH[name]) {
        blend.current?.to(idle, BLEND_OUT);
        playing.current = null;
      }
    }
    blend.current?.update(delta);

    // Attentive: the head, and a little of the upper body, turn toward the pointer.
    const p = pointer.current;
    yaw.current = MathUtils.damp(yaw.current, p ? p.x : 0, FOLLOW.lambda, delta);
    pitch.current = MathUtils.damp(pitch.current, p ? p.y : 0, FOLLOW.lambda, delta);
    turn.euler.set(0, yaw.current * FOLLOW.spineYaw, 0);
    turnBy.spine(turn.q.setFromEuler(turn.euler));
    turn.euler.set(pitch.current * FOLLOW.headPitch, yaw.current * FOLLOW.headYaw, 0);
    turnBy.head(turn.q.setFromEuler(turn.euler));
  });

  return (
    <group ref={group}>
      <primitive object={model} />
    </group>
  );
}

/**
 * Neutral white light, built locally (no HDR download). The direct lights are the original
 * ones; the studio panels stand in for the old "studio" HDR so he reads as he always has, and a
 * faint rim behind keeps the dark jacket's outline on the dark theme.
 */
export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 2]} intensity={1} />
      <directionalLight position={[0, 3, -4]} intensity={0.5} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={6} position={[0, 1.5, 5]} scale={[8, 5, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={4.5} position={[-4, 2.5, 2]} scale={[4, 5, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={4.5} position={[4, 2.5, 2]} scale={[4, 5, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
        <Lightformer form="rect" intensity={2} position={[0, 2, -4]} scale={[6, 4, 1]} target={[0, 1, 0]} />
      </Environment>
    </>
  );
}

export default function AvatarStage({ framing, ...avatar }: StageProps) {
  const { position, fov } = FRAMING[framing];
  const wrapper = useRef<HTMLDivElement>(null);
  const pointer = usePointerTarget(wrapper);
  const still = useMemo(() => prefersReducedMotion(), []);
  const light = useMemo(() => isLightDevice(), []);
  // Fade in once the model is in the scene; set on the DOM so the Canvas never re-renders.
  const onReady = useMemo(() => () => wrapper.current?.setAttribute("data-ready", ""), []);

  return (
    <div ref={wrapper} className="avatar-stage h-full w-full">
      <Canvas camera={{ position: [...position], rotation: [0, 0, 0], fov }} dpr={light ? [1, 1.5] : [1, 2]} frameloop={still ? "demand" : "always"} aria-hidden>
        <Lighting />
        <Suspense fallback={null}>
          <Avatar {...avatar} pointer={pointer} onReady={onReady} />
          {framing === "full" && <ContactShadows position={[0, 0, 0]} opacity={0.45} scale={2.4} blur={2.4} far={1} resolution={256} frames={1} />}
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(BODY);
useGLTF.preload(GESTURES);
