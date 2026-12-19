import type { CollectionEntry } from "astro:content";

type ProjectMeta = CollectionEntry<"projects">["data"];

export type ProjectSummary = Omit<
  ProjectMeta,
  "gallery" | "galleryAspect" | "date" | "stack" | "hasImage" | "slug"
> & {
  slug: string;
  stars: number;
  stack: string[];
  cover?: { src: string; srcSet?: string };
};
