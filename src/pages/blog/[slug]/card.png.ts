import { resolve } from "node:path";
import type { APIRoute } from "astro";
import sharp from "sharp";
import { getPosts, postDate } from "@/lib/blog";

export async function getStaticPaths() {
  return (await getPosts()).map(({ id, data }) => ({ params: { slug: id }, props: data }));
}

const scene = "src/assets/pixelScene";
const mountains = await sharp(`${scene}/mount4.png`)
  .composite([3, 2, 1].map((n) => ({ input: `${scene}/mount${n}.png` })))
  .png()
  .toBuffer();
const backdrop = await sharp({
  create: { width: 1200, height: 630, channels: 3, background: "#160f22" },
})
  .composite([
    { input: await sharp(`${scene}/stars.svg`).resize(1200, 630).png().toBuffer() },
    {
      input: await sharp(`${scene}/moon.png`)
        .resize(144, 144, { kernel: "nearest" })
        .png()
        .toBuffer(),
      left: 986,
      top: 42,
    },
    {
      input: await sharp(mountains)
        .resize(1200, 340, { fit: "fill", kernel: "nearest" })
        .toBuffer(),
      gravity: "south",
    },
  ])
  .png()
  .toBuffer();

async function line(text: string, color: string, center: number, height: number) {
  const escaped = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${escaped}</span>`,
      font: "VT323",
      fontfile: resolve("src/assets/fonts/VT323-Regular.ttf"),
      rgba: true,
      width: 800,
      height,
      align: "center",
      wrap: "word-char",
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return {
    input: data,
    left: Math.round((1200 - info.width) / 2),
    top: Math.round(center - info.height / 2),
  };
}

export const GET: APIRoute<{ title: string; topic: string; date: Date }> = async ({ props }) => {
  const image = await sharp(backdrop)
    .composite([
      await line(props.topic.toUpperCase(), "#ffdc87", 97, 32),
      await line(props.title, "#dcbaff", 220, 148),
      await line(
        `Syahrul Bhudi Ferdiansyah  ·  ${postDate.format(props.date)}`,
        "#fff4db",
        346,
        30,
      ),
    ])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/png" } });
};
