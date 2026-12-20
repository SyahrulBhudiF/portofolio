// @ts-check

import mdx from "@astrojs/mdx";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { codeFrameTransformer, fieldNotesTheme } from "./src/lib/field-notes-shiki.mjs";

// https://astro.build/config
export default defineConfig({
  site: "https://www.ryuko.my.id",
  prefetch: true,
  integrations: [react(), mdx()],
  markdown: {
    shikiConfig: {
      theme: fieldNotesTheme,
      transformers: [codeFrameTransformer],
    },
  },
  vite: {
    // Production builds must not replace a running dev server's dependency cache.
    cacheDir: `./node_modules/.vite/${process.env.NODE_ENV}`,
    plugins: [tailwindcss()],
  },
});
