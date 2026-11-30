import fs from "node:fs";
import path from "node:path";
import { visit } from "unist-util-visit";
import { imageSize } from "image-size";
import type { Root, Element } from "hast";

/**
 * Adds `width`/`height` (when the file is a local image in `public/`) plus
 * `loading="lazy"` and `decoding="async"` to images in Markdown bodies.
 *
 * Markdown images are plain <img> tags and bypass astro:assets, so giving them
 * intrinsic dimensions stops the page shifting while they load, and lazy
 * loading keeps off-screen images out of the initial request.
 */
export default function rehypeContentImages() {
  return (tree: Root) => {
    let imageIndex = 0;

    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "img") return;

      const props = node.properties ?? {};
      const src = typeof props.src === "string" ? props.src : "";

      if (
        props.width === undefined &&
        props.height === undefined &&
        src.startsWith("/")
      ) {
        try {
          const file = path.join(process.cwd(), "public", src.split("?")[0]);
          const { width, height } = imageSize(fs.readFileSync(file));
          if (width && height) {
            props.width = width;
            props.height = height;
          }
        } catch {
          // Remote or missing image: leave it without dimensions.
        }
      }

      // The first image is usually the one above the fold: load it eagerly so
      // it does not wait on the lazy-loading heuristics.
      const isFirstImage = imageIndex++ === 0;

      // Never override an author's explicit choice.
      if (props.loading === undefined) {
        props.loading = isFirstImage ? "eager" : "lazy";
      }
      if (isFirstImage && props.fetchpriority === undefined) {
        props.fetchpriority = "high";
      }
      if (props.decoding === undefined) props.decoding = "async";

      node.properties = props;
    });
  };
}
