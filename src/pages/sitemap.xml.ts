import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { getPosts } from "@/lib/blog";

export const GET: APIRoute = async ({ site }) => {
  const [projects, posts] = await Promise.all([getCollection("projects"), getPosts()]);
  const paths = [
    "/",
    ...projects.map(({ id, data }) => `/projects/${data.slug ?? id}/`),
    ...posts.filter(({ data }) => !data.draft).map(({ id }) => `/blog/${id}/`),
  ];
  const urls = paths.map((path) => {
    const url = new URL(path, site).href.replaceAll("&", "&amp;");
    return `  <url><loc>${url}</loc></url>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
