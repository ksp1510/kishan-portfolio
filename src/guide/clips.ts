/**
 * The guide's narration is recorded: one audio clip per stop, made with `npm run voice`.
 * Each clip is named after a hash of the exact words, so editing a stop's text in script.ts
 * simply leaves its old clip unused until the clips are made again.
 * No browser APIs here: the clip generator imports this file too.
 */

/** Words a speech engine gets wrong, written the way they should sound. The page is unchanged. */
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

/** FNV-1a: a small, stable hash of the words, used as the clip's file name. */
export function clipName(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

export function clipUrl(text: string) {
  return `/voice/${clipName(text)}.mp3`;
}
