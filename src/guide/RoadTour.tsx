"use client";
/* eslint-disable react-hooks/immutability -- three.js objects are mutable by design: the scene is driven by assignment, outside React state. */

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import { type RefObject, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  type AnimationAction,
  AnimationClip,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  FileLoader,
  Float32BufferAttribute,
  type Group,
  type InstancedMesh,
  LoopOnce,
  LoopRepeat,
  MathUtils,
  Object3D,
  type PerspectiveCamera,
  SRGBColorSpace,
  Vector3,
} from "three";
import { SkeletonUtils } from "three-stdlib";
import { BODY, GESTURE_LENGTH, GESTURES, Lighting } from "./AvatarStage";
import GuideBubble, { Close } from "./GuideBubble";
import { useGuide } from "./GuideProvider";
import { type Sign, tour } from "./script";
import { SceneBoundary } from "./Stage";

/**
 * The road tour: the guide walks a winding road past one signboard per stop. At each sign he
 * stops, turns to the visitor and explains it, then walks on when they press Next.
 * The avatar's look is never changed; only where he stands and how he moves.
 */

const WALK = "/models/walk.json";
const SPACING = 8.5; // metres of road between signs
const LEAD_IN = 5; // he walks this far to reach the first sign
const ROAD_WIDTH = 2.6;
const SIGN_OFFSET = 2.6; // from the centre line to the sign
const STAND_BEFORE = 1.1; // he stops this far before the sign, so both stay in view
const ACCEL = 1.8; // m/s², starting off
const DECEL = 1.5; // m/s², slowing to a stop
const UP = new Vector3(0, 1, 0);

/** Paper and ink for the signboards: the same in both themes, like real painted boards. */
const PAPER = { face: "#f5ecd7", ink: "#2b2118", pencil: "#6b5a48", rule: "#e3d3b4", madder: "#b0281c", indigo: "#2e3a87", wood: "#6b4a2f" };

type Theme = { background: string; road: string; marking: string; ground: string; crown: string; trunk: string };

function readTheme(): Theme {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const background = v("--background", "#f5ecd7");
  return {
    background,
    // Painted flat, like the page: a shade off the sky for the ground, a shade more for the road.
    ground: dark ? v("--surface", "#2a2119") : "#ebdfc2",
    road: dark ? v("--border", "#3e3226") : "#d9c7a3",
    marking: dark ? "#8a7a64" : v("--line", "#2b2118"),
    crown: dark ? "#4f5636" : "#9aa063",
    trunk: dark ? "#3d2c1e" : "#7a5a3c",
  };
}

/** A small seeded random, so the trees grow in the same places on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The road's centre line, and where each stop and sign sits along it. */
function buildRoad(count: number) {
  const points: Vector3[] = [];
  for (let k = -2; k <= count + 5; k++) points.push(new Vector3(Math.sin(k * 0.75) * 2.6, 0, -k * SPACING));
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  const length = curve.getLength();
  const firstSign = SPACING * 2 + LEAD_IN; // past the two lead-in control points
  const signAt = Array.from({ length: count }, (_, k) => firstSign + k * SPACING * 1.02);
  const standAt = signAt.map((s) => s - STAND_BEFORE);

  const frame = (s: number, point = new Vector3(), tangent = new Vector3(), side = new Vector3()) => {
    const u = MathUtils.clamp(s / length, 0, 1);
    curve.getPointAt(u, point);
    curve.getTangentAt(u, tangent);
    side.crossVectors(tangent, UP).normalize();
    return { point, tangent, side };
  };

  const signs = signAt.map((s, k) => {
    const { point, tangent, side } = frame(s);
    const hand = k % 2 === 0 ? 1 : -1; // alternate sides of the road
    const position = point.clone().addScaledVector(side, SIGN_OFFSET * hand);
    // Face the road, turned a little toward whoever is walking up to it.
    const facing = side.clone().multiplyScalar(-hand).multiplyScalar(Math.cos(0.45)).addScaledVector(tangent, -Math.sin(0.45));
    return { position, rotationY: Math.atan2(facing.x, facing.z), hand, centre: position.clone().setY(1.95) };
  });

  // Every line the camera looks along at a sign: from behind as he walks up, and from across the
  // road while he talks (landscape and portrait framings). Trees are kept off all of them.
  const sightlines: [Vector3, Vector3][] = [];
  signs.forEach((sign, k) => {
    const stand = frame(standAt[k]);
    const before = frame(Math.max(0, standAt[k] - 14));
    const behind = before.point.clone().addScaledVector(before.tangent, -5);
    sightlines.push([behind, sign.position], [before.point, sign.position]);
    for (const far of [1, 1.55]) {
      const camera = stand.point.clone().addScaledVector(stand.side, -sign.hand * 3.9 * far).addScaledVector(stand.tangent, 2.6 * far);
      sightlines.push([camera, sign.position], [camera, stand.point]);
    }
  });

  return { curve, length, signAt, standAt, signs, sightlines, frame, start: standAt[0] - LEAD_IN };
}

/** Distance on the ground from (x, z) to the segment a–b. */
function distanceToSegment(x: number, z: number, a: Vector3, b: Vector3) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
}
type Road = ReturnType<typeof buildRoad>;

/** A flat strip along the road, between two offsets from the centre line, for each [from, to] span. */
function strip(road: Road, spans: [number, number][], a: number, b: number, y: number, step = 0.5) {
  const positions: number[] = [];
  const indices: number[] = [];
  const p = new Vector3();
  const t = new Vector3();
  const side = new Vector3();
  for (const [from, to] of spans) {
    const n = Math.max(1, Math.ceil((to - from) / step));
    const base = positions.length / 3;
    for (let i = 0; i <= n; i++) {
      road.frame(from + ((to - from) * i) / n, p, t, side);
      positions.push(p.x + side.x * a, y, p.z + side.z * a, p.x + side.x * b, y, p.z + side.z * b);
      if (i < n) {
        const j = base + i * 2;
        indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function RoadSurface({ road, theme }: { road: Road; theme: Theme }) {
  const { surface, edges, dashes } = useMemo(() => {
    const all: [number, number][] = [[0, road.length]];
    const dashSpans: [number, number][] = [];
    for (let s = 0; s < road.length - 1; s += 2.2) dashSpans.push([s, s + 1]);
    const edge = ROAD_WIDTH / 2 - 0.14;
    const left = strip(road, all, -edge - 0.05, -edge + 0.05, 0.012);
    const right = strip(road, all, edge - 0.05, edge + 0.05, 0.012);
    const edgePositions = [...(left.getAttribute("position").array as Float32Array)];
    const rightPositions = right.getAttribute("position").array as Float32Array;
    const leftIndex = [...(left.getIndex()?.array ?? [])];
    const offset = edgePositions.length / 3;
    const merged = new BufferGeometry();
    merged.setAttribute("position", new Float32BufferAttribute([...edgePositions, ...rightPositions], 3));
    merged.setIndex([...leftIndex, ...[...(right.getIndex()?.array ?? [])].map((i) => i + offset)]);
    merged.computeVertexNormals();
    left.dispose();
    right.dispose();
    return {
      surface: strip(road, all, -ROAD_WIDTH / 2, ROAD_WIDTH / 2, 0.006),
      edges: merged,
      dashes: strip(road, dashSpans, -0.05, 0.05, 0.014, 0.25),
    };
  }, [road]);

  useEffect(
    () => () => {
      surface.dispose();
      edges.dispose();
      dashes.dispose();
    },
    [surface, edges, dashes],
  );

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, -road.length / 2 + 20]}>
        <planeGeometry args={[220, road.length + 120]} />
        <meshBasicMaterial color={theme.ground} toneMapped={false} />
      </mesh>
      <mesh geometry={surface}>
        <meshBasicMaterial color={theme.road} toneMapped={false} side={DoubleSide} />
      </mesh>
      <mesh geometry={edges}>
        <meshBasicMaterial color={theme.marking} toneMapped={false} side={DoubleSide} />
      </mesh>
      <mesh geometry={dashes}>
        <meshBasicMaterial color={theme.marking} toneMapped={false} side={DoubleSide} />
      </mesh>
    </group>
  );
}

/** Round trees on both sides, kept clear of the road and the signs. */
function Trees({ road, theme, light }: { road: Road; theme: Theme; light: boolean }) {
  const trunks = useRef<InstancedMesh>(null);
  const crowns = useRef<InstancedMesh>(null);
  const spots = useMemo(() => {
    const random = seeded(1510);
    const list: { x: number; z: number; scale: number; turn: number }[] = [];
    const p = new Vector3();
    const t = new Vector3();
    const side = new Vector3();
    for (let s = 0; s < road.length; s += light ? 4.5 : 3) {
      for (const hand of [-1, 1]) {
        if (random() < 0.35) continue;
        road.frame(s + random() * 2, p, t, side);
        const out = ROAD_WIDTH / 2 + 2.6 + random() * 9;
        const x = p.x + side.x * out * hand;
        const z = p.z + side.z * out * hand;
        const scale = 0.75 + random() * 0.7;
        const clearance = 0.75 * scale + 0.9; // the crown's radius, and a margin
        if (road.signs.some((g) => Math.hypot(g.position.x - x, g.position.z - z) < 3.2)) continue;
        if (road.sightlines.some(([a, b]) => distanceToSegment(x, z, a, b) < clearance)) continue;
        list.push({ x, z, scale, turn: random() * Math.PI });
      }
    }
    return list;
  }, [road, light]);

  useEffect(() => {
    const o = new Object3D();
    spots.forEach((spot, i) => {
      o.position.set(spot.x, 0.45 * spot.scale, spot.z);
      o.rotation.set(0, spot.turn, 0);
      o.scale.setScalar(spot.scale);
      o.updateMatrix();
      trunks.current?.setMatrixAt(i, o.matrix);
      o.position.y = 1.35 * spot.scale;
      o.updateMatrix();
      crowns.current?.setMatrixAt(i, o.matrix);
    });
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
    if (crowns.current) crowns.current.instanceMatrix.needsUpdate = true;
  }, [spots]);

  return (
    <>
      <instancedMesh ref={trunks} args={[undefined, undefined, spots.length]}>
        <cylinderGeometry args={[0.07, 0.1, 0.9, 6]} />
        <meshStandardMaterial color={theme.trunk} roughness={1} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, spots.length]}>
        <icosahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial color={theme.crown} roughness={1} flatShading />
      </instancedMesh>
    </>
  );
}

/** The page's own fonts, by the family names next/font gave them. */
function pageFonts() {
  const css = getComputedStyle(document.body);
  const family = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    display: family("--font-display-face", "sans-serif"),
    body: family("--font-body", "sans-serif"),
    mono: family("--font-ledger", "monospace"),
  };
}

/** Paints one signboard as a ledger page: number, heading, ruled rows, dates and stamps. */
function paintSign(sign: Sign, index: number, total: number, fonts: ReturnType<typeof pageFonts>, width: number) {
  const W = width;
  const H = Math.round(width * 0.625);
  const k = W / 1024; // everything below is drawn for 1024 wide
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  c.scale(k, k);
  const w = 1024;
  const h = 640;

  c.fillStyle = PAPER.face;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = PAPER.ink;
  c.lineWidth = 6;
  c.strokeRect(14, 14, w - 28, h - 28);
  // The khata's red double margin.
  c.strokeStyle = PAPER.madder;
  c.lineWidth = 2;
  for (const x of [70, 77]) {
    c.beginPath();
    c.moveTo(x, 17);
    c.lineTo(x, h - 17);
    c.stroke();
  }

  const left = 100;
  const right = w - 56;
  c.textBaseline = "alphabetic";
  c.fillStyle = PAPER.pencil;
  c.font = `500 26px ${fonts.mono}`;
  c.fillText(`${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, left, 72);

  // Heading: as large as fits on one line.
  let size = 68;
  c.font = `700 ${size}px ${fonts.display}`;
  while (c.measureText(sign.heading).width > right - left && size > 40) {
    size -= 2;
    c.font = `700 ${size}px ${fonts.display}`;
  }
  c.fillStyle = PAPER.ink;
  c.fillText(sign.heading, left, 150);

  const rows = sign.lines.length;
  const rowHeight = Math.min(84, (h - 210) / Math.max(rows, 1));
  let y = 200;
  for (const line of sign.lines) {
    const mid = y + rowHeight / 2;
    // The rule under each row.
    c.strokeStyle = PAPER.rule;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(left - 22, y + rowHeight);
    c.lineTo(right, y + rowHeight);
    c.stroke();

    let end = right;
    if (line.stamp) {
      c.font = `600 23px ${fonts.mono}`;
      const label = line.stamp.toUpperCase();
      const bw = c.measureText(label).width + 28;
      c.save();
      c.translate(right - bw / 2, mid);
      c.rotate(-0.06);
      c.strokeStyle = PAPER.indigo;
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(-bw / 2, -21, bw, 42, 7);
      c.stroke();
      c.fillStyle = PAPER.indigo;
      c.textAlign = "center";
      c.fillText(label, 0, 8);
      c.restore();
      end = right - bw - 18;
    } else if (line.meta) {
      c.font = `500 26px ${fonts.mono}`;
      c.fillStyle = PAPER.pencil;
      c.textAlign = "right";
      c.fillText(line.meta, right, mid + 8);
      c.textAlign = "left";
      end = right - c.measureText(line.meta).width - 22;
    }

    // The row's words: shrink a little to fit, then trim with an ellipsis.
    let fs = Math.min(42, rowHeight * 0.6);
    c.font = `500 ${fs}px ${fonts.body}`;
    while (c.measureText(line.text).width > end - left && fs > 26) {
      fs -= 1;
      c.font = `500 ${fs}px ${fonts.body}`;
    }
    let words = line.text;
    while (c.measureText(words).width > end - left && words.length > 4) words = `${words.slice(0, -2).trimEnd()}…`;
    c.fillStyle = PAPER.ink;
    c.textAlign = "left";
    c.fillText(words, left, mid + fs * 0.35);
    y += rowHeight;
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function useSignTextures(light: boolean) {
  const [textures, setTextures] = useState<CanvasTexture[] | null>(null);
  useEffect(() => {
    let live = true;
    let made: CanvasTexture[] = [];
    const fonts = pageFonts();
    // Draw once the page's fonts are ready, so the boards use them and not a fallback.
    Promise.all([
      document.fonts.load(`700 68px ${fonts.display}`),
      document.fonts.load(`500 34px ${fonts.body}`),
      document.fonts.load(`500 26px ${fonts.mono}`),
    ])
      .catch(() => undefined)
      .then(() => {
        if (!live) return;
        made = tour.map((stop, i) => paintSign(stop.sign, i, tour.length, fonts, light ? 768 : 1024));
        setTextures(made);
      });
    return () => {
      live = false;
      made.forEach((t) => t.dispose());
    };
  }, [light]);
  return textures;
}

function Signboards({ road, onPick }: { road: Road; onPick: (index: number) => void }) {
  const light = useLight();
  const textures = useSignTextures(light);
  if (!textures) return null;
  return (
    <>
      {road.signs.map((sign, i) => (
        <group
          key={i}
          position={sign.position}
          rotation-y={sign.rotationY}
          onClick={(e) => {
            e.stopPropagation();
            onPick(i);
          }}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "")}
        >
          {[-1.02, 1.02].map((x) => (
            <mesh key={x} position={[x, 1.05, -0.07]}>
              <cylinderGeometry args={[0.06, 0.075, 2.1, 8]} />
              <meshStandardMaterial color={PAPER.wood} roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, 1.95, -0.045]}>
            <boxGeometry args={[2.52, 1.62, 0.07]} />
            <meshStandardMaterial color={PAPER.ink} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.95, 0]}>
            <planeGeometry args={[2.4, 1.5]} />
            <meshBasicMaterial map={textures[i]} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** A soft round shadow that follows him: cheaper than real shadows, and kind to phones. */
function useBlobTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const c = canvas.getContext("2d")!;
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.42)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    return new CanvasTexture(canvas);
  }, []);
}

/** What the walker shares with the camera each frame. */
type Rig = { position: Vector3; tangent: Vector3; side: Vector3; talking: boolean; stop: number; snap: boolean };

function dampAngle(from: number, to: number, lambda: number, dt: number) {
  const d = ((((to - from + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  return from + d * (1 - Math.exp(-lambda * dt));
}

function Walker({ road, rig, curtain, onReady }: { road: Road; rig: RefObject<Rig>; curtain: RefObject<HTMLDivElement | null>; onReady: () => void }) {
  const { step, markArrived } = useGuide();
  const group = useRef<Group>(null);
  const shadow = useRef<Group>(null);
  const body = useGLTF(BODY);
  const { animations } = useGLTF(GESTURES);
  const walkJson = useLoader(FileLoader, WALK) as string;
  const blob = useBlobTexture();

  const { clips, strideSpeed } = useMemo(() => {
    const data = JSON.parse(walkJson);
    return { clips: [...animations, AnimationClip.parse(data)], strideSpeed: data.strideSpeedPerHipHeight as number };
  }, [walkJson, animations]);

  // His look is untouched: the same model, cloned with its skeleton.
  const model = useMemo(() => SkeletonUtils.clone(body.scene), [body.scene]);
  const speed = useMemo(() => {
    model.updateMatrixWorld(true);
    const hips = model.getObjectByName("Hips");
    const y = hips ? hips.getWorldPosition(new Vector3()).y : 1;
    return strideSpeed * y; // metres a second at which his feet stay planted
  }, [model, strideSpeed]);

  const { actions } = useAnimations(clips, group);

  const state = useRef({
    s: road.start,
    v: 0,
    heading: 0,
    arrivedAt: -1,
    lastStep: -1,
    gesture: null as AnimationAction | null,
    gestureName: "",
    gestureTime: 0,
    gestureWeight: 0,
    first: true,
  });
  const point = useMemo(() => new Vector3(), []);
  const tangent = useMemo(() => new Vector3(), []);
  const side = useMemo(() => new Vector3(), []);
  const toCamera = useMemo(() => new Vector3(), []);

  useEffect(() => {
    const idle = actions.idle;
    const walk = actions.walk;
    if (!idle || !walk) return;
    idle.reset().setLoop(LoopRepeat, Infinity).setEffectiveWeight(1).play();
    walk.reset().setLoop(LoopRepeat, Infinity).setEffectiveWeight(0).play();
    onReady();
  }, [actions, onReady]);

  useFrame(({ camera }, rawDelta) => {
    const g = group.current;
    const idle = actions.idle;
    const walk = actions.walk;
    if (!g || !idle || !walk || step === null) return;
    const dt = Math.min(rawDelta, 1 / 20); // a dropped frame should not make him jump
    const st = state.current;
    const r = rig.current;

    // A jump of more than one stop is a cut, behind a quick paper-coloured fade.
    if (st.lastStep !== step) {
      if (st.lastStep >= 0 && Math.abs(step - st.lastStep) > 1) {
        st.s = road.standAt[step];
        st.v = 0;
        r.snap = true;
        curtain.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
      if (st.first) r.snap = true;
      st.first = false;
      st.lastStep = step;
      st.arrivedAt = -1;
    }

    const target = road.standAt[step];
    const dist = target - st.s;
    const away = Math.abs(dist);
    const moving = away > 0.01;
    if (moving) {
      const brake = Math.sqrt(2 * DECEL * away);
      st.v = Math.max(0.3, Math.min(speed, st.v + ACCEL * dt, brake));
      st.s += Math.sign(dist) * Math.min(away, st.v * dt);
    } else {
      st.s = target;
      st.v = 0;
      if (st.arrivedAt !== step) {
        st.arrivedAt = step;
        // He has reached the sign: a gesture, then the words.
        const name = tour[step].gesture;
        const next = name === "idle" ? null : actions[name];
        // Next then straight Back: he is still making this gesture, so let it run on, not restart.
        const running = next !== null && next === st.gesture && st.gestureWeight > 0.05;
        if (st.gesture && st.gesture !== next) st.gesture.stop();
        st.gesture = next ?? null;
        st.gestureName = name;
        if (!running) st.gestureTime = 0;
        if (next && !running) {
          next.reset().setLoop(name === "wave" ? LoopRepeat : LoopOnce, name === "wave" ? Infinity : 1);
          next.clampWhenFinished = true;
          next.setEffectiveWeight(st.gestureWeight).play();
        }
        markArrived(step);
      }
    }

    // Blend: walking in proportion to his speed, the gesture while he talks, idle for the rest.
    const walkWeight = st.v / speed;
    const talking = !moving;
    st.gestureTime += dt;
    const length = st.gestureName in GESTURE_LENGTH ? GESTURE_LENGTH[st.gestureName as keyof typeof GESTURE_LENGTH] : 0;
    const gestureTarget = talking && st.gesture && st.gestureTime < length ? 1 : 0;
    st.gestureWeight = MathUtils.damp(st.gestureWeight, gestureTarget, 5, dt);
    const gw = Math.min(st.gestureWeight, 1 - walkWeight);
    walk.setEffectiveWeight(walkWeight);
    walk.setEffectiveTimeScale(MathUtils.lerp(0.55, 1, walkWeight));
    st.gesture?.setEffectiveWeight(gw);
    idle.setEffectiveWeight(Math.max(0, 1 - walkWeight - gw));

    // Where he is, and which way he faces: along the road while walking, to the visitor while talking.
    road.frame(st.s, point, tangent, side);
    g.position.copy(point);
    let heading: number;
    if (talking) {
      toCamera.copy(camera.position).sub(point);
      heading = Math.atan2(toCamera.x, toCamera.z);
    } else {
      heading = Math.atan2(tangent.x * Math.sign(dist), tangent.z * Math.sign(dist));
    }
    st.heading = r.snap ? heading : dampAngle(st.heading, heading, talking ? 3 : 6, dt);
    g.rotation.y = st.heading;
    shadow.current?.position.set(point.x, 0.02, point.z);

    r.position.copy(point);
    r.tangent.copy(tangent);
    r.side.copy(side);
    r.talking = talking;
    r.stop = step;
  });

  return (
    <>
      <group ref={group}>
        <primitive object={model} />
      </group>
      <group ref={shadow}>
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1.3, 1.3]} />
          <meshBasicMaterial map={blob} transparent depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

/** Follows him from behind while he walks; swings round to face him and the sign when he talks. */
function CameraRig({ road, rig }: { road: Road; rig: RefObject<Rig> }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const want = useMemo(() => ({ position: new Vector3(), look: new Vector3() }), []);
  const look = useMemo(() => new Vector3(), []);
  const sign = useMemo(() => new Vector3(), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 20);
    const r = rig.current;
    const portrait = size.width < size.height;
    const far = portrait ? 1.55 : 1;
    const fov = portrait ? 58 : 40;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    if (r.talking) {
      const s = road.signs[r.stop];
      sign.copy(s.centre);
      // From across the road, a little ahead: him in front, his sign beside and behind him.
      want.position
        .copy(r.position)
        .addScaledVector(r.side, -s.hand * 3.9 * far)
        .addScaledVector(r.tangent, 2.6 * far)
        .addScaledVector(UP, 1.55);
      want.look.copy(r.position).addScaledVector(UP, 1.35).lerp(sign, 0.5);
      if (portrait) want.look.y -= 0.35; // room for the speech bubble below
    } else {
      want.position.copy(r.position).addScaledVector(r.tangent, -5 * far).addScaledVector(UP, 2.5);
      want.look.copy(r.position).addScaledVector(r.tangent, 3.5).addScaledVector(UP, 1.1);
    }

    if (r.snap) {
      camera.position.copy(want.position);
      look.copy(want.look);
      r.snap = false;
    } else {
      const lambda = r.talking ? 1.8 : 2.6;
      camera.position.x = MathUtils.damp(camera.position.x, want.position.x, lambda, dt);
      camera.position.y = MathUtils.damp(camera.position.y, want.position.y, lambda, dt);
      camera.position.z = MathUtils.damp(camera.position.z, want.position.z, lambda, dt);
      look.x = MathUtils.damp(look.x, want.look.x, lambda * 1.3, dt);
      look.y = MathUtils.damp(look.y, want.look.y, lambda * 1.3, dt);
      look.z = MathUtils.damp(look.z, want.look.z, lambda * 1.3, dt);
    }
    camera.lookAt(look);
  });
  return null;
}

/** Phones and small screens get a lighter road: fewer trees, smaller boards, lower resolution. */
function useLight() {
  return useMemo(() => window.matchMedia("(max-width: 640px), (pointer: coarse)").matches, []);
}

function Scene({ curtain, onReady }: { curtain: RefObject<HTMLDivElement | null>; onReady: () => void }) {
  const { goTo } = useGuide();
  const light = useLight();
  const theme = useMemo(() => readTheme(), []);
  const road = useMemo(() => buildRoad(tour.length), []);
  const rig = useRef<Rig>({ position: new Vector3(), tangent: new Vector3(0, 0, -1), side: new Vector3(1, 0, 0), talking: false, stop: 0, snap: true });
  const background = useMemo(() => new Color(theme.background), [theme]);

  return (
    <>
      <primitive attach="background" object={background} />
      <fog attach="fog" args={[theme.background, 14, light ? 34 : 44]} />
      <Lighting />
      <RoadSurface road={road} theme={theme} />
      <Trees road={road} theme={theme} light={light} />
      <Signboards road={road} onPick={goTo} />
      <Suspense fallback={null}>
        <Walker road={road} rig={rig} curtain={curtain} onReady={onReady} />
      </Suspense>
      <CameraRig road={road} rig={rig} />
    </>
  );
}

export default function RoadTour() {
  const { step, goTo, next, back, end, toContact } = useGuide();
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const light = useMemo(() => window.matchMedia("(max-width: 640px), (pointer: coarse)").matches, []);
  const onReady = useMemo(() => () => setReady(true), []);

  // While the road is open: the page behind stays still, focus stays here, and comes back after.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    dialog.current?.focus();
    return () => {
      html.style.overflow = overflow;
      document.body.style.cursor = "";
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  // Arrow keys walk the road.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back]);

  if (step === null) return null;

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="A walk through Kishan's work"
      tabIndex={-1}
      className="road-tour fixed inset-0 z-50 bg-background outline-none"
    >
      <SceneBoundary>
        <Canvas camera={{ fov: 40, near: 0.1, far: 90, position: [0, 2.5, 6] }} dpr={light ? [1, 1.5] : [1, 2]} aria-hidden>
          <Suspense fallback={null}>
            <Scene curtain={curtain} onReady={onReady} />
          </Suspense>
        </Canvas>
      </SceneBoundary>

      <div ref={curtain} aria-hidden className="pointer-events-none absolute inset-0 bg-background opacity-0" />

      {!ready && (
        <p className="absolute inset-0 grid place-items-center font-display text-xl font-semibold text-muted" role="status">
          Setting out…
        </p>
      )}

      {/* Milestones: every stop, in order; any one can be visited. */}
      <nav aria-label="Stops on the road" className="absolute inset-x-3 top-3 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-5">
        <ol className="flex flex-wrap items-center gap-1.5 rounded-bubble border-[1.5px] border-line bg-surface/90 p-1.5 shadow-block backdrop-blur-sm">
          {tour.map((stop, i) => (
            <li key={stop.title}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${i + 1}. ${stop.title}`}
                aria-current={i === step ? "step" : undefined}
                title={stop.title}
                className={`grid h-9 w-9 place-items-center rounded-full font-mono text-xs transition-colors duration-200 ${
                  i === step ? "bg-accent text-on-accent" : i < step ? "bg-accent-soft text-foreground" : "text-muted hover:bg-accent-soft"
                }`}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={toContact} className="btn btn-ghost hidden text-sm sm:inline-flex">
            Skip to contact
          </button>
          <button
            type="button"
            onClick={end}
            aria-label="Leave the road"
            title="Leave the road"
            className="grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-line bg-surface text-muted shadow-block hover:text-foreground"
          >
            <Close />
          </button>
        </div>
      </nav>

      <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[25rem]">
        <GuideBubble tail="none" />
      </div>
    </div>
  );
}

useGLTF.preload(BODY);
useGLTF.preload(GESTURES);
