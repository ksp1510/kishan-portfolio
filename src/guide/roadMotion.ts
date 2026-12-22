import { MathUtils, Vector3 } from "three";

/** How he and the camera move on the road tour: plain numbers in, plain numbers out. */

const ACCEL = 1.8; // m/s², starting off
const DECEL = 1.5; // m/s², slowing to a stop
/** He turns to within this of his way before he sets off, so he never walks sideways. */
const SET_OFF = MathUtils.degToRad(25);
/** Below this share of his stride speed the walk blends into standing. */
const WALK_FADE = 0.35;
/** How quickly the walk's weight follows (about 0.3s). */
const CLOSE_STEP = 9;
/** How quickly the camera swings between following and facing him. */
const SWING = 2.2;

/** The signed angle from one heading to another, the short way round. */
export function angleBetween(from: number, to: number) {
  return MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;
}

export type Walk = { s: number; v: number; heading: number };

/**
 * One frame of walking toward `target` along the road. Speed is signed, so turning back means
 * slowing down first. `along` is the heading of the road at `s`. Returns true once he is there.
 */
export function stepWalk(w: Walk, target: number, along: number, stride: number, dt: number) {
  const dist = target - w.s;
  if (Math.abs(dist) < 0.0005 && Math.abs(w.v) < 0.06) {
    w.s = target;
    w.v = 0;
    return true;
  }
  const way = Math.abs(w.v) > 0.05 ? Math.sign(w.v) : Math.sign(dist);
  const turn = angleBetween(w.heading, way > 0 ? along : along + Math.PI);
  w.heading += turn * (1 - Math.exp(-5 * dt));

  let want = Math.sign(dist) * Math.min(stride, Math.sqrt(2 * DECEL * Math.abs(dist)));
  if (Math.abs(w.v) <= 0.05 && Math.abs(turn) > SET_OFF) want = 0;
  const slowing = want * w.v < 0 || Math.abs(want) < Math.abs(w.v);
  const most = (slowing ? DECEL * 2 : ACCEL) * dt;
  w.v += MathUtils.clamp(want - w.v, -most, most);

  const move = w.v * dt;
  // The last few millimetres: stop on the spot rather than step over it.
  w.s = move * dist > 0 && Math.abs(move) >= Math.abs(dist) ? target : w.s + move;
  return false;
}

/**
 * The walk clip plays exactly as fast as he moves, so his feet stay planted while he speeds up and
 * slows down; its weight eases, so he closes his last step instead of snapping upright.
 */
export function walkBlend(weight: number, v: number, stride: number, dt: number) {
  const share = Math.abs(v) / stride;
  return { weight: MathUtils.damp(weight, MathUtils.smoothstep(share, 0, WALK_FADE), CLOSE_STEP, dt), timeScale: share };
}

/** A critically damped spring: starts and ends gently, and can change its mind half way. */
type Spring = { at: number; speed: number };
function stepSpring(spring: Spring, target: number, dt: number) {
  const x = spring.at - target;
  const t = (spring.speed + SWING * x) * dt;
  const e = Math.exp(-SWING * dt);
  spring.speed = (spring.speed - SWING * t) * e;
  spring.at = target + (x + t) * e;
}

const FOLLOW = { distance: 5, height: 2.5 };
/** Portrait screens stand further back; less so behind him, or the swing would run into the sign he has passed. */
const PORTRAIT = { follow: 1.1, face: 1.55 };
/** From across the road, a little ahead: him in front, his sign beside and behind him. */
export const FACE = { angle: Math.PI - Math.atan2(3.9, 2.6), distance: Math.hypot(3.9, 2.6), height: 1.55 };

/**
 * The camera's way round him. `angle` runs from 0 (behind him as he walks on) past FACE.angle to
 * PI (behind him as he walks back); `face` is how much it is framing him and his sign.
 */
export type Swing = { angle: Spring; face: Spring };
export const newSwing = (): Swing => ({ angle: { at: 0, speed: 0 }, face: { at: 0, speed: 0 } });

/** One frame of the camera's swing; `back` means he left the last stop going back. */
export function stepSwing(swing: Swing, talking: boolean, back: boolean, snap: boolean, dt: number) {
  const angle = talking ? FACE.angle : back ? Math.PI : 0;
  const face = talking ? 1 : 0;
  if (snap) {
    swing.angle = { at: angle, speed: 0 };
    swing.face = { at: face, speed: 0 };
    return;
  }
  stepSpring(swing.angle, angle, dt);
  stepSpring(swing.face, face, dt);
}

export type Place = { position: Vector3; tangent: Vector3; side: Vector3 };

/** Where the camera stands: `angle` round him on the side away from the sign, `k` (0 to 1) of the way to facing him. */
export function cameraPosition(at: Place, hand: number, angle: number, k: number, portrait: boolean, out: Vector3) {
  const distance = MathUtils.lerp(FOLLOW.distance * (portrait ? PORTRAIT.follow : 1), FACE.distance * (portrait ? PORTRAIT.face : 1), k);
  out
    .copy(at.position)
    .addScaledVector(at.tangent, -Math.cos(angle) * distance)
    .addScaledVector(at.side, -hand * Math.sin(angle) * distance);
  out.y += MathUtils.lerp(FOLLOW.height, FACE.height, k);
  return out;
}

const facing = new Vector3();
/** What the camera looks at: the road he is walking into, turning into him and his sign. */
export function cameraLook(at: Place, sign: Vector3, angle: number, k: number, portrait: boolean, out: Vector3) {
  facing.copy(at.position);
  facing.y += 1.35;
  facing.lerp(sign, 0.5);
  if (portrait) facing.y -= 0.35; // room for the speech bubble below
  out.copy(at.position).addScaledVector(at.tangent, 3.5 * Math.cos(angle));
  out.y += 1.1;
  return out.lerp(facing, k);
}
