import type { APIRoute } from "astro";
import { previews } from "@/lib/projectImages";

export function getStaticPaths() {
  return Array.from(previews, ([file, data]) => ({ params: { file }, props: { data } }));
}

export const GET: APIRoute<{ data: Buffer }> = ({ props }) =>
  new Response(new Uint8Array(props.data), {
    headers: { "Content-Type": "image/webp" },
  });
