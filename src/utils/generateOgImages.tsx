import fs from "node:fs/promises";
import path from "node:path";
import satori, { type SatoriOptions } from "satori";
import { Resvg } from "@resvg/resvg-js";
import { type CollectionEntry } from "astro:content";
import postOgImage from "./og-templates/post";
import siteOgImage from "./og-templates/site";

// Fonts are committed under src/assets/fonts so OG images are generated
// deterministically: no network request during `astro build`, works in CI and
// offline. Resolved from the project root because this module is bundled.
const fontDir = path.join(process.cwd(), "src", "assets", "fonts");
const [fontRegular, fontBold] = await Promise.all([
  fs.readFile(path.join(fontDir, "IBMPlexMono-Regular.ttf")),
  fs.readFile(path.join(fontDir, "IBMPlexMono-SemiBold.ttf")),
]);

const options: SatoriOptions = {
  width: 1200,
  height: 630,
  embedFont: true,
  fonts: [
    {
      name: "IBM Plex Mono",
      data: fontRegular,
      weight: 400,
      style: "normal",
    },
    {
      name: "IBM Plex Mono",
      data: fontBold,
      weight: 600,
      style: "normal",
    },
  ],
};

function svgBufferToPngBuffer(svg: string) {
  const resvg = new Resvg(svg);
  const pngData = resvg.render();
  return pngData.asPng();
}

export async function generateOgImageForPost(post: CollectionEntry<"blog">) {
  const svg = await satori(postOgImage(post), options);
  return svgBufferToPngBuffer(svg);
}

export async function generateOgImageForSite() {
  const svg = await satori(siteOgImage(), options);
  return svgBufferToPngBuffer(svg);
}
