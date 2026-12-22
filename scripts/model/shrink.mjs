/**
 * Makes the copy of the avatar the site downloads: `npm run model`.
 * Only the textures' file format changes (to WebP, same pixel sizes). Shape, skeleton, materials
 * and proportions are copied as they are, and every texture must stay within MIN_PSNR of the
 * original, so he looks the same. The original, model.glb, is never written to.
 */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const IN = "public/models/model.glb";
const OUT = "public/models/avatar.v1.glb"; // cached for a year: give a changed model a new number
/**
 * Decibels, measured on the decoded pixels: colours people look at, and the maps that shape the light.
 * Chosen by comparing renders with the original (2026-12-22): at the sizes the site shows him, the
 * average difference is under 1 step in 255.
 */
const MIN_PSNR = { colour: 40, normal: 38, other: 34 };

const glb = readFileSync(IN);
const jsonLength = glb.readUInt32LE(12);
const gltf = JSON.parse(glb.subarray(20, 20 + jsonLength).toString());
const bin = glb.subarray(28 + jsonLength);
const viewBytes = (v) => bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);

// What each image is for.
const use = new Map();
for (const m of gltf.materials) {
  const image = (t) => t && gltf.textures[t.index].source;
  use.set(image(m.pbrMetallicRoughness?.baseColorTexture), "colour");
  use.set(image(m.normalTexture), "normal");
}

async function pixels(data) {
  const { data: raw, info } = await sharp(data).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { raw, info };
}

/** How close two images are where they can be seen: see-through pixels do not count. */
function psnr(a, b) {
  let sum = 0;
  let n = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] === 0 && b[i + 3] === 0) continue;
    for (let c = 0; c < 4; c++) if (c < 3 || a[i + 3] < 255) { sum += (a[i + c] - b[i + c]) ** 2; n++; }
  }
  return sum ? 10 * Math.log10(255 ** 2 / (sum / n)) : Infinity;
}

const replaced = new Map(); // bufferView index -> new bytes
await Promise.all(
  gltf.images.map(async (image, i) => {
    const kind = use.get(i) ?? "other";
    const original = viewBytes(gltf.bufferViews[image.bufferView]);
    const before = await pixels(original);
    let best = null;
    for (const quality of [80, 85, 90, 93, 96, 98, 100]) {
      const data = await sharp(original).webp({ quality, alphaQuality: 100, smartSubsample: true, effort: 6 }).toBuffer();
      const score = psnr(before.raw, (await pixels(data)).raw);
      best = { data, score, quality };
      if (score >= MIN_PSNR[kind]) break;
    }
    const keep = best.score < MIN_PSNR[kind] || best.data.length >= original.length;
    if (!keep) {
      replaced.set(image.bufferView, best.data);
      image.mimeType = "image/webp";
    }
    console.log(
      `${String(i).padStart(2)} ${kind.padEnd(6)} ${before.info.width}px ${(original.length / 1024).toFixed(0).padStart(5)} KB -> ` +
        (keep ? `kept (best ${best.score.toFixed(1)} dB, ${(best.data.length / 1024).toFixed(0)} KB)` : `${(best.data.length / 1024).toFixed(0).padStart(4)} KB  quality ${best.quality}, ${best.score.toFixed(1)} dB`),
    );
  }),
);

for (const t of gltf.textures) {
  if (gltf.images[t.source].mimeType !== "image/webp") continue;
  t.extensions = { ...t.extensions, EXT_texture_webp: { source: t.source } };
  delete t.source;
}
for (const key of ["extensionsUsed", "extensionsRequired"]) gltf[key] = [...new Set([...(gltf[key] ?? []), "EXT_texture_webp"])];

const parts = [];
let offset = 0;
gltf.bufferViews.forEach((view, i) => {
  const data = replaced.get(i) ?? viewBytes(view);
  view.byteOffset = offset;
  view.byteLength = data.length;
  const padding = (4 - (data.length % 4)) % 4;
  parts.push(data, Buffer.alloc(padding));
  offset += data.length + padding;
});
gltf.buffers[0].byteLength = offset;

let json = Buffer.from(JSON.stringify(gltf));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, " ")]);
const chunk = (length, type) => {
  const b = Buffer.alloc(8);
  b.writeUInt32LE(length, 0);
  b.writeUInt32LE(type, 4);
  return b;
};
const header = Buffer.alloc(12);
header.write("glTF");
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + 8 + json.length + 8 + offset, 8);
const out = Buffer.concat([header, chunk(json.length, 0x4e4f534a), json, chunk(offset, 0x004e4942), ...parts]);
writeFileSync(OUT, out);
console.log(`${IN} ${(glb.length / 1e6).toFixed(2)} MB -> ${OUT} ${(out.length / 1e6).toFixed(2)} MB`);
