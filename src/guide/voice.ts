import { clipUrl } from "./clips";

/**
 * The guide's voice: recorded clips (see clips.ts), the same natural voice on every device.
 *
 * Phones only allow sound that starts inside a tap. One audio element is used throughout:
 * once it has played in a tap, it may play again later on its own, for example when the guide
 * reaches a signboard on the road.
 */

let player: HTMLAudioElement | null = null;

function audio() {
  if (typeof window === "undefined") return null;
  if (!player) {
    player = new Audio();
    player.preload = "auto";
  }
  return player;
}

/** Read the words aloud, replacing anything already playing. */
export function speak(text: string) {
  const a = audio();
  if (!a) return;
  const url = clipUrl(text);
  if (!a.src.endsWith(url)) a.src = url;
  a.currentTime = 0;
  a.muted = false;
  a.play().catch(() => undefined); // no clip for these words, or the browser said no: stay quiet
}

/**
 * Call from inside a tap when the words will be spoken a little later (on the road, once he
 * arrives): unlocks the player for this page on phones, and starts loading the clip.
 */
export function primeSpeech(text: string) {
  const a = audio();
  if (!a) return;
  a.pause();
  a.src = clipUrl(text);
  a.muted = true;
  a.play()
    .then(() => {
      a.pause();
      a.currentTime = 0;
    })
    .catch(() => undefined);
}

export function stopSpeaking() {
  player?.pause();
}
