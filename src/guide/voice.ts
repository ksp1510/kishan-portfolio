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

/** Words the engines get wrong, written the way they should sound. Speech only: the page is unchanged. */
const SAY: [RegExp, string][] = [
  [/\b([A-Za-z]+)\.js\b/g, "$1 J S"], // Next.js, Node.js
  [/\b([A-Za-z]+)\.ts\b/g, "$1 T S"],
  [/\bU\.?S\.?A\.?(?=\W|$)/g, "U S A"],
  [/\bU\.S\.?(?=\W|$)/g, "U S"],
  [/\bUS\b/g, "U S"],
  [/\be\.g\./gi, "for example"],
  [/\bi\.e\./gi, "that is"],
  [/\bJSON\b/g, "jason"],
  [/\bOAuth\b/g, "oh auth"],
];

/**
 * How the guide should sound. Known short forms are spelled out; any other word written in
 * capitals (AWS, CRM, SDK, AI) is read letter by letter instead of as a made-up word.
 */
export function forSpeech(text: string) {
  let out = text;
  for (const [pattern, say] of SAY) out = out.replace(pattern, say);
  // Capitals, optionally with a lowercase plural: AWS, CRM, APIs.
  out = out.replace(/\b([A-Z]{2,6})(s?)\b/g, (_, caps: string, plural: string) => caps.split("").join(" ") + (plural ? "'s" : ""));
  return out;
}

/** Sentences, so no single utterance runs long enough for Chrome to cut it off. */
function sentences(text: string) {
  // Split only where a sentence really ends: punctuation followed by a space or the end.
  return text
    .split(/(?<=[.!?]["')\]]*)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Read the text aloud, replacing anything already being read. Call it from a tap or click. */
export function speak(text: string) {
  if (!supported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  synth.resume(); // Chrome can leave the queue paused after a cancel.
  const voice = pickVoice();
  for (const part of sentences(forSpeech(text))) {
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

/**
 * Unlock speech for later, from inside a tap. Phones only allow speech that starts in a user
 * gesture; once a (silent) utterance has started that way, the page may speak later on its
 * own, for example when the guide reaches a signboard.
 */
let primed = false;
export function primeSpeech() {
  if (!supported() || primed) return;
  primed = true;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (supported()) window.speechSynthesis.cancel();
}
