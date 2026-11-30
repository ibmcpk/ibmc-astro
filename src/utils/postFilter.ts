import { SITE } from "@config";
import type { CollectionEntry } from "astro:content";

const postFilter = ({ data }: CollectionEntry<"blog">) => {
  const isPublishTimePassed =
    Date.now() >
    new Date(data.pubDatetime).getTime() - SITE.scheduledPostMargin;
  return !data.draft && (import.meta.env.DEV || isPublishTimePassed);
};

/** Draft filter for route generation: a scheduled (future-dated) post must not
 *  be reachable at its own URL or listed in the sitemap before it is published. */
export const isPublished = ({ data }: CollectionEntry<"blog">) =>
  postFilter({ data } as CollectionEntry<"blog">);

export default postFilter;
