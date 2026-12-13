/**
 * The guide's voice, on the browser's own speech synthesis.
 *
 * Two rules make it work everywhere:
 * - Pick a real English voice by hand. Setting only `lang` lets the browser fall back to its
 *   default voice, which on many systems is not English and reads the text as gibberish.
 * - Speak from inside the tap. iOS Safari and Android Chrome only allow speech that starts in
 *   a user gesture, so `speak` must be called from a click handler, never from an effect.
 */

const NOVELTY = /espeak|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|pipe organ/i;

function score(voice: SpeechSynthesisVoice) {
  const lang = voice.lang.replace("_", "-").toLowerCase();
  if (!lang.startsWith("en") || NOVELTY.test(voice.name)) return -1;
  let s = 0;
  // Natural and network voices sound human; the rest are acceptable fallbacks.
  if (/natural|neural|online|enhanced|premium/i.test(voice.name)) s += 40;
  if (/google/i.test(voice.name)) s += 30;
  if (/microsoft/i.test(voice.name)) s += 20;
  if (/samantha|daniel|karen|moira|serena|rishi|veena|aaron|nicky/i.test(voice.name)) s += 25;
  // Kishan's own English is Indian English; then the common ones.
  if (lang === "en-in") s += 15;
  else if (lang === "en-us" || lang === "en-gb") s += 10;
  if (voice.localService) s += 2;
  return s;
}

let chosen: SpeechSynthesisVoice | null = null;

function supported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function pickVoice() {
  if (chosen) return chosen;
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of window.speechSynthesis.getVoices()) {
    const s = score(v);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  chosen = best;
  return chosen;
}

// Voices load asynchronously in Chrome: choose again once the full list arrives.
if (supported()) {
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    chosen = null;
  });
}

/** Sentences, so no single utterance runs long enough for Chrome to cut it off. */
function sentences(text: string) {
  return (text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}

/** Read the text aloud, replacing anything already being read. Call it from a tap or click. */
export function speak(text: string) {
  if (!supported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  synth.resume(); // Chrome can leave the queue paused after a cancel.
  const voice = pickVoice();
  for (const part of sentences(text)) {
    const u = new SpeechSynthesisUtterance(part);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = "en-US";
    }
    u.rate = 1;
    u.pitch = 1;
    synth.speak(u);
  }
}

export function stopSpeaking() {
  if (supported()) window.speechSynthesis.cancel();
}
