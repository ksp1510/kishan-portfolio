// Makes the guide's narration: one MP3 per tour stop, named after its words (see src/guide/clips.ts).
// Needs Piper (pip install piper-tts) and a Piper voice, plus ffmpeg. Set:
//   PIPER_PYTHON  the Python that has piper-tts installed
//   PIPER_VOICE   the voice's .onnx file (we use en_US-ryan-high)
// Then: npm run voice
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { clipName, forSpeech } from "../../src/guide/clips.ts";
import { tour } from "../../src/guide/script.ts";

const python = process.env.PIPER_PYTHON;
const voice = process.env.PIPER_VOICE;
if (!python || !voice) {
  console.error("Set PIPER_PYTHON and PIPER_VOICE first (see the top of scripts/voice/make.mjs).");
  process.exit(1);
}

const out = path.resolve(import.meta.dirname, "../../public/voice");
fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "voice-"));
const wanted = new Set();

for (const stop of tour) {
  const name = clipName(stop.text);
  wanted.add(`${name}.mp3`);
  const mp3 = path.join(out, `${name}.mp3`);
  if (fs.existsSync(mp3)) {
    console.log(`kept  ${name}  ${stop.title}`);
    continue;
  }
  const wav = path.join(tmp, `${name}.wav`);
  execFileSync(python, [path.join(import.meta.dirname, "synthesize.py"), voice, wav], { input: forSpeech(stop.text) });
  // Mono 64 kbps MP3 plays everywhere, phones included; a short fade at both ends avoids clicks.
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-af", "afade=t=in:d=0.03,areverse,afade=t=in:d=0.08,areverse", "-ac", "1", "-b:a", "64k", mp3]);
  console.log(`made  ${name}  ${stop.title}`);
}

// Clips no stop uses any more.
for (const file of fs.readdirSync(out)) {
  if (file.endsWith(".mp3") && !wanted.has(file)) {
    fs.rmSync(path.join(out, file));
    console.log(`removed  ${file}`);
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
