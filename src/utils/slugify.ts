import { slug as slugger } from "github-slugger";

/**
 * Canonical display label for a tag slug. Tags are matched case-insensitively
 * (so `IBDP`, `ibdp` and `IbDp` are the same tag), but the label shown to
 * readers — and the text used for matching — comes from this map so that
 * acronyms keep their capitalisation (`iA` stays `iA`, not `ia`).
 */
const TAG_LABELS: Record<string, string> = {
  ia: "iA",
  ibdp: "IBDP",
  myp: "MYP",
  sat: "SAT",
  dsat: "dSAT",
  "dsat-app": "dSAT app",
  math: "Math",
  "math-ai": "Math AI",
  "math-aa": "Math AA",
  ib: "IB",
  "e-assessments": "eAssessments",
  eassessments: "eAssessments",
  "data-booklet": "Data booklet",
  "formula-booklet": "Formula booklet",
  "topic-list": "Topic list",
  "exam-prep": "Exam prep",
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
  sciences: "Sciences",
  "formula-sheet": "Formula sheet",
  practice: "Practice",
  posters: "Posters",
  safety: "Safety",
  app: "Apps",
  apps: "Apps",
  vocabulary: "Vocabulary",
};

export const slugifyStr = (str: string) => slugger(str);

export const slugifyAll = (arr: string[]) => arr.map(str => slugifyStr(str));

/**
 * Turn a raw gallery tag into a canonical `{ tag, tagName }` pair.
 * `tag` is the URL-safe, lower-case key used for matching and routing;
 * `tagName` is the human-readable label shown on the page.
 */
export const canonicalTag = (rawTag: string) => {
  const tag = slugifyStr(rawTag.trim());
  return { tag, tagName: TAG_LABELS[tag] ?? rawTag.trim() };
};
