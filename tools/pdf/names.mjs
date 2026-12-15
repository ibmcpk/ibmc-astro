/**
 * Naming rule for every downloadable PDF: the post's slug, then the site, so a
 * file found loose on a laptop still says where it came from.
 *
 *   ib-math-ai-sl-content-changes_ibmc.pk.pdf
 *
 * The IB's own formula booklets are served byte-for-byte as issued, but their
 * *filenames* follow the same rule so the download folder is consistent.
 */
import path from "node:path";

/** Every resource: output filename ⇄ the post that offers it. */
export const NAMES = {
  // MYP sciences
  "myp-physics-formula-sheet": "myp-physics-formula-sheet_ibmc.pk.pdf",
  "myp-integrated-science-formula-sheet": "myp-integrated-science-formula-sheet_ibmc.pk.pdf",
  "myp-units-of-measurement": "myp-units-of-measurement_ibmc.pk.pdf",
  "myp-chemistry-exam-topics": "myp-chemistry-exam-topics_ibmc.pk.pdf",
  "myp-physics-exam-topics": "myp-physics-exam-topics_ibmc.pk.pdf",
  "myp-biology-exam-topics": "myp-biology-exam-topics_ibmc.pk.pdf",
  "clp-hazard-symbols": "clp-hazard-symbols_ibmc.pk.pdf",
  "lab-safety-guidelines": "lab-safety-guidelines_ibmc.pk.pdf",

  "myp-igcse-biology-checklist": "myp-igcse-biology-checklist_ibmc.pk.pdf",
  "myp-igcse-chemistry-checklist": "myp-igcse-chemistry-checklist_ibmc.pk.pdf",
  "myp-igcse-physics-checklist": "myp-igcse-physics-checklist_ibmc.pk.pdf",

  // MYP mathematics — topical practice, Set A (IBMC-written, not IB papers)
  "myp-math-practice-number-set-a": "myp-math-practice-number-set-a_ibmc.pk.pdf",
  "myp-math-practice-algebra-set-a": "myp-math-practice-algebra-set-a_ibmc.pk.pdf",
  "myp-math-practice-geometry-set-a": "myp-math-practice-geometry-set-a_ibmc.pk.pdf",
  "myp-math-practice-statistics-set-a": "myp-math-practice-statistics-set-a_ibmc.pk.pdf",
  "myp-math-practice-probability-set-a": "myp-math-practice-probability-set-a_ibmc.pk.pdf",

  // MYP interdisciplinary learning — mock paper and response points
  "myp-idu-mock-set-a-nov-2026": "myp-idu-mock-set-a-nov-2026_ibmc.pk.pdf",
  "myp-idu-mock-set-b-nov-2026": "myp-idu-mock-set-b-nov-2026_ibmc.pk.pdf",
  "myp-idu-mock-nov-2026-points": "myp-idu-mock-nov-2026-points_ibmc.pk.pdf",

  // Study posters — one A4 sheet each, greyscale, line art
  "myp-data-reading-graphs-poster": "myp-data-reading-graphs-poster_ibmc.pk.pdf",
  "dp-quadratics-three-forms-poster": "dp-quadratics-three-forms-poster_ibmc.pk.pdf",
  "sat-geometry-given-or-known-poster": "sat-geometry-given-or-known-poster_ibmc.pk.pdf",

  // DP mathematics — current guides
  "dp-math-syllabus-topic-list": {
    "aa-sl": "ib-dp-math-aa-sl-syllabus-topic-list_ibmc.pk.pdf",
    "aa-hl": "ib-dp-math-aa-hl-syllabus-topic-list_ibmc.pk.pdf",
    "ai-sl": "ib-dp-math-ai-sl-syllabus-topic-list_ibmc.pk.pdf",
    "ai-hl": "ib-dp-math-ai-hl-syllabus-topic-list_ibmc.pk.pdf",
  },
  "math-aa-sl-formula-booklet": "ib-math-aa-sl-formula-booklet_ibmc.pk.pdf",
  "math-aa-hl-formula-booklet": "ib-math-aa-hl-formula-booklet_ibmc.pk.pdf",
  "math-ai-sl-formula-booklet": "ib-math-ai-sl-formula-booklet_ibmc.pk.pdf",
  "math-ai-hl-formula-booklet": "ib-math-ai-hl-formula-booklet_ibmc.pk.pdf",

  // DP mathematics — 2027 curriculum
  "dp-math-transition-2027-2029": "ib-math-transition-2027-to-2029_ibmc.pk.pdf",
  "dp-math-ia-criteria-2029": "ib-math-ia-criteria-2029_ibmc.pk.pdf",
  "dp-math-aa-sl-content-changes": "ib-math-aa-sl-content-changes_ibmc.pk.pdf",
  "dp-math-aa-hl-content-changes": "ib-math-aa-hl-content-changes_ibmc.pk.pdf",
  "dp-math-ai-sl-content-changes": "ib-math-ai-sl-content-changes_ibmc.pk.pdf",
  "dp-math-ai-hl-content-changes": "ib-math-ai-hl-content-changes_ibmc.pk.pdf",
};

/** Public URL for a named resource. */
export const urlFor = name => `/post-pdfs/${name}`;

/** Where build.mjs writes a given resource. */
export const outPathFor = (outDir, name) => path.join(outDir, name);
