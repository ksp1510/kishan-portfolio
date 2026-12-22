import type { AnimationClip } from "three";

/**
 * The same clip made with the other hand: left and right bones swap, and every rotation is
 * reflected across his middle. For rotation-only clips on a symmetric skeleton, like ours.
 */
export function mirrorClip(clip: AnimationClip, name: string) {
  const mirrored = clip.clone();
  mirrored.name = name;
  for (const track of mirrored.tracks) {
    track.name = track.name.replace(/^(Left|Right)/, (hand) => (hand === "Left" ? "Right" : "Left"));
    for (let i = 0; i < track.values.length; i += 4) {
      track.values[i + 1] *= -1;
      track.values[i + 2] *= -1;
    }
  }
  return mirrored;
}
