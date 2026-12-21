import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import react from "@astrojs/react";
import remarkGfm from "remark-gfm";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import sitemap from "@astrojs/sitemap";
import rehypeContentImages from "./src/utils/rehype-content-images";
import fs from "node:fs";
import path from "node:path";
import { SITE } from "./src/config";

// https://astro.build/config
export default defineConfig({
  site: SITE.website,
  integrations: [
    tailwind({
      applyBaseStyles: false,
    }),
    react(),
    sitemap({
      // PDFs cannot contain an HTML canonical link. Listing these downloadable
      // booklets in the sitemap is a hint that our URLs are preferred; Google
      // may still select another copy when it finds the same IB document.
      customPages: [
        new URL(
          "post-pdfs/ib-math-aa-sl-formula-booklet_ibmc.pk.pdf",
          SITE.website
        ).href,
        new URL(
          "post-pdfs/ib-math-aa-hl-formula-booklet_ibmc.pk.pdf",
          SITE.website
        ).href,
      ],
      // Canonical page-1 URLs only: /posts/ and /tags/<tag>/ (not /posts/1/).
      filter: page =>
        !/\/posts\/1\/$/.test(page) && !/\/tags\/[^/]+\/1\/$/.test(page),
      // Tell crawlers when each resource last changed, using the frontmatter
      // dates (file mtimes are not meaningful in CI, which checks out fresh).
      serialize: item => {
        const dir = path.join(process.cwd(), "src", "content", "blog");
        const files = fs.readdirSync(dir).filter(f => f.endsWith(".md"));

        const readDates = (file: string) => {
          const frontmatter =
            fs.readFileSync(path.join(dir, file), "utf8").split(/^---$/m)[1] ??
            "";
          const pick = (key: string) =>
            frontmatter
              .match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1]
              ?.trim();
          const date = pick("modDatetime") || pick("pubDatetime");
          return date ? new Date(date) : undefined;
        };

        const slug = item.url.match(/\/posts\/([^/]+)\/$/)?.[1];
        if (!slug) return item;

        // Pagination routes (/posts/2/) take the newest post date.
        if (/^\d+$/.test(slug)) {
          const newest = files
            .map(readDates)
            .filter((d): d is Date => !!d)
            .sort((a, b) => b.getTime() - a.getTime())[0];
          return newest ? { ...item, lastmod: newest.toISOString() } : item;
        }

        const file =
          files.find(f => {
            const fm =
              fs.readFileSync(path.join(dir, f), "utf8").split(/^---$/m)[1] ??
              "";
            const declared = fm.match(/^slug:\s*(.+)$/m)?.[1]?.trim();
            return declared === slug;
          }) ?? files.find(f => f.replace(/\.md$/, "").endsWith(slug));

        const date = file ? readDates(file) : undefined;
        return date ? { ...item, lastmod: date.toISOString() } : item;
      },
    }),
  ],
  markdown: {
    remarkPlugins: [
      remarkGfm,
      remarkToc,
      [
        remarkCollapse,
        {
          test: "Table of contents",
        },
      ],
    ],
    rehypePlugins: [rehypeContentImages],
    shikiConfig: {
      theme: "one-dark-pro",
      wrap: true,
    },
  },
  vite: {
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
    // Allow proxied preview / tunnel hosts so `astro dev` does not reject the
    // Host header. (`astro preview` uses its own Vite instance and ignores this.)
    server: { allowedHosts: true },
  },
  scopedStyleStrategy: "where",
});
