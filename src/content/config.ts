import { SITE } from "@config";
import { defineCollection, z } from "astro:content";

/** A printable companion file, or an external link when `download: false`. */
const resourceLink = () =>
  z.object({
    href: z.string(),
    title: z.string(),
    meta: z.string().optional(),
    label: z.string().optional(),
    download: z.boolean().optional(),
  });

const blog = defineCollection({
  type: "content",
  schema: ({ image }) =>
    z.object({
      author: z.string().default(SITE.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      // NOTE: `slug` is reserved by Astro in content-collection schemas and is
      // read straight from frontmatter (falling back to the filename), so it is
      // intentionally not declared here. It is still editable in .pages.yml.
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).min(1).default(["others"]),
      ogImage: image()
        .refine(img => img.width >= 1200 && img.height >= 630, {
          message: "OpenGraph image must be at least 1200 X 630 pixels!",
        })
        .or(z.string().url({ message: "ogImage must be an image import or an absolute URL" }))
        .optional(),
      description: z.string(),
      canonicalURL: z.string().optional(),
      /**
       * Printable companion file(s), offered above the body of a resource post.
       * One link, or an array when the post carries several files (eg. all four
       * DP maths topic lists). `download: false` marks an external link, which
       * opens in a new tab instead of being fetched.
       */
      resource: z
        .union([resourceLink(), z.array(resourceLink()).min(1)])
        .optional(),
      /** The same panel as a list, for the CMS field that holds several files. */
      resourceList: z.array(resourceLink()).min(1).optional(),
    }),
});

export const collections = { blog };
