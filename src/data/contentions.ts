/**
 * The Contentions wall.
 *
 * Quotations from Shaykh Abdal Hakim Murad's *Contentions* archive, kept here so
 * the site can show them on their own page and end posts with one. Every entry is
 * transcribed verbatim from https://abdalhakimmuradarchive.com/contentions — the
 * numbered reference is kept so a quote can always be traced back to its source.
 *
 * To add a quote: append an object. The page and the post footers pick it up
 * automatically; nothing else needs editing.
 *
 * House rule (site content): religious terminology is not used on this site's
 * resource pages, so the selection favours the maxims about learning, work,
 * attention and conduct that sit alongside the maths.
 */

export interface Contention {
  /** Verbatim wording. */
  text: string;
  /** Contentions set and item, eg. { set: 6, n: 23 }. */
  ref: { set: number; n: number };
  /** Short thematic line, shown under the quote on the wall. */
  theme?: string;
}

export const ATTRIBUTION = "S. Abdul Hakim";

export const CONTENTIONS: Contention[] = [
  {
    text: "Life is vocation, not vacation.",
    ref: { set: 6, n: 23 },
    theme: "On work",
  },
  {
    text: "Compliance is no excuse for strictness.",
    ref: { set: 5, n: 16 },
    theme: "On teaching",
  },
  {
    text: "The voracious cannot be veracious.",
    ref: { set: 6, n: 28 },
    theme: "On appetite",
  },
  {
    text: "Formalism is an excuse.",
    ref: { set: 5, n: 9 },
    theme: "On method",
  },
  {
    text: "The zealot is wrong, even when he is right.",
    ref: { set: 6, n: 27 },
    theme: "On conviction",
  },
  {
    text: "Truth is stronger than faction.",
    ref: { set: 5, n: 8 },
    theme: "On argument",
  },
  {
    text: "Only the guilt-edged makes us take stock.",
    ref: { set: 6, n: 30 },
    theme: "On reflection",
  },
  {
    text: "What can modernity tell those who dislike shopping?",
    ref: { set: 6, n: 26 },
    theme: "On attention",
  },
  {
    text: "We would change the world, did it not entertain us so.",
    ref: { set: 6, n: 31 },
    theme: "On distraction",
  },
  {
    text: "We should not do as we like; but we should like what we should do.",
    ref: { set: 2, n: 3 },
    theme: "On discipline",
  },
  {
    text: "There is no true engagement without detachment.",
    ref: { set: 2, n: 4 },
    theme: "On attention",
  },
  {
    text: "The worst arrogance is the one that yields a sort of humility.",
    ref: { set: 6, n: 25 },
    theme: "On humility",
  },
  {
    text: "Trying to be loved is not the best way of becoming lovable.",
    ref: { set: 2, n: 16 },
    theme: "On approval",
  },
  {
    text: "Some drink deeply at the Fountain of Life; others merely gargle.",
    ref: { set: 5, n: 3 },
    theme: "On depth",
  },
  {
    text: "To blame others for our misfortunes is always a victory for the nafs.",
    ref: { set: 2, n: 2 },
    theme: "On responsibility",
  },
  {
    text: "The companion before the road, and the road before the destination.",
    ref: { set: 2, n: 7 },
    theme: "On company",
  },
  {
    text: "Muhasaba: you will not move forwards until you look backwards.",
    ref: { set: 3, n: 18 },
    theme: "On review",
  },
  {
    text: "To be resigned is not to resign.",
    ref: { set: 3, n: 11 },
    theme: "On patience",
  },
  {
    text: "How easy it is to forget how easy it is to forget!",
    ref: { set: 3, n: 2 },
    theme: "On memory",
  },
];

/** A quote chosen by page number, so a multi-page PDF rotates through them. */
export const contentionFor = (index: number): Contention =>
  CONTENTIONS[index % CONTENTIONS.length];
