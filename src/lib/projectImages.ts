import { createHash } from "node:crypto";
import { globSync, readFileSync, statSync } from "node:fs";
import sharp from "sharp";

// Only large screenshots need previews. Keep the public originals for full-size views.
const sources = globSync("assets/projects/*/*.{png,webp}", { cwd: "public" });
export const previews = new Map<string, Buffer>();
const srcSets = new Map<string, string>();

for (const path of sources) {
  const file = `public/${path}`;
  const src = `/${path.replaceAll("\\", "/")}`;
  if (statSync(file).size < 128 * 1024 || src.endsWith("/cover.png")) continue;
  const original = readFileSync(file);
  const image = sharp(original);
  const { width } = await image.metadata();
  const candidates = [];
  for (const size of [400, 768, 1080]) {
    if (size >= width) break;
    const data = await image.clone().resize(size).webp({ lossless: true }).toBuffer();
    if (data.length >= original.length) break;
    const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
    previews.set(hash, data);
    candidates.push(`/previews/${hash}.webp ${size}w`);
  }
  if (candidates.length) srcSets.set(src, [...candidates, `${src} ${width}w`].join(", "));
}

export function projectImage(src: string) {
  return { src, srcSet: srcSets.get(src) };
}
