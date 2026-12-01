import { SITE } from "@config";
import { defineCollection, z } from "astro:content";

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
      /** Printable companion file, offered at the end of a resource post. */
      resource: z
        .object({
          href: z.string(),
          title: z.string(),
          meta: z.string().optional(),
        })
        .optional(),
    }),
});

export const collections = { blog };
