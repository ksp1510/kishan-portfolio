import type { AnimationAction } from "three";

/**
 * Blends between clips so the weights always add up to one, even when a blend is cut short:
 * every blend starts from the weights as they are now. (three's own crossFadeTo starts from
 * full weight, which makes an interrupted gesture jump.)
 */
export function createBlend(base: AnimationAction) {
  const weights = new Map<AnimationAction, number>([[base, 1]]);
  let from = new Map(weights);
  let target = base;
  let elapsed = 0;
  let duration = 0; // 0 when nothing is blending

  return {
    weightOf: (action: AnimationAction) => weights.get(action) ?? 0,
    to(next: AnimationAction, seconds: number) {
      if (next === target) return;
      if (!weights.has(next)) weights.set(next, 0);
      next.setEffectiveWeight(weights.get(next)!);
      from = new Map(weights);
      target = next;
      elapsed = 0;
      duration = seconds;
    },
    update(delta: number) {
      if (!duration) return;
      elapsed += delta;
      const k = Math.min(1, elapsed / duration);
      for (const [action, weight] of from) {
        const now = weight * (1 - k) + (action === target ? k : 0);
        weights.set(action, now);
        action.setEffectiveWeight(now);
      }
      if (k < 1) return;
      duration = 0;
      // The base keeps running at no weight, so it never restarts; finished gestures are let go.
      for (const action of from.keys()) {
        if (action === target || action === base) continue;
        action.stop();
        weights.delete(action);
      }
    },
  };
}
