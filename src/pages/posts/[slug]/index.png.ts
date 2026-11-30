import type { APIRoute } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import { generateOgImageForPost } from "@utils/generateOgImages";
import postFilter from "@utils/postFilter";

export async function getStaticPaths() {
  const posts = await getCollection("blog")
    .then(p => p.filter(postFilter))
    .then(p => p.filter(({ data }) => !data.ogImage));

  return posts.map(post => ({
    // Keyed on the entry slug so it matches the og:image URL built in PostDetails.
    params: { slug: post.slug },
    props: post,
  }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(
    new Uint8Array(
      await generateOgImageForPost(props as CollectionEntry<"blog">)
    ),
    {
      headers: { "Content-Type": "image/png" },
    }
  );
