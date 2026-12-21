import { createHash } from "node:crypto";
import { globSync, readFileSync, statSync } from "node:fs";
import sharp from "sharp";

// Pre-size tilted covers for 1x displays so the browser doesn't blur small text when rotating.
const sources = globSync("assets/projects/*/*.{png,webp}", { cwd: "public" });
export const previews = new Map<string, Buffer>();
const srcSets = new Map<string, string>();

for (const path of sources) {
  const file = `public/${path}`;
  const src = `/${path.replaceAll("\\", "/")}`;
  const cover = src.endsWith("/cover.webp");
  if (src.endsWith("/cover.png") || (!cover && statSync(file).size < 128 * 1024)) continue;
  const original = readFileSync(file);
  const image = sharp(original);
  const { width } = await image.metadata();
  const candidates = [];
  for (const size of [cover ? 480 : 400, 768, 1080]) {
    if (size >= width) break;
    const preview = image.clone().resize(size);
    const data = await (cover && size === 480
      ? preview.sharpen({ sigma: 0.7, m1: 1.2, m2: 2 }).webp({ quality: 94, smartSubsample: true })
      : preview.webp({ lossless: true })
    ).toBuffer();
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
