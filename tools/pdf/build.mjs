/**
 * Build every downloadable resource into public/post-pdfs.
 *
 *   npm run pdf            (from tools/pdf)
 *   npm run pdf:resources  (from the repo root)
 *
 * The PDFs are generated once and committed, so the site build stays fast and
 * CI never needs PDFKit.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildPhysicsFormulas } from "./docs/physics-formulas.mjs";
import { buildIntegrated } from "./docs/integrated.mjs";
import { buildUnits } from "./docs/units.mjs";
import { buildIgcseMypScience } from "./docs/igcse-myp-science.mjs";
import { buildTopicList } from "./docs/topic-list.mjs";
import { buildClp } from "./docs/clp.mjs";
import { buildSafety } from "./docs/safety.mjs";
import { buildSyllabusList } from "./docs/dp-syllabus.mjs";
import { buildTransition } from "./docs/dp-transition.mjs";
import { buildIA } from "./docs/dp-ia.mjs";
import { buildContentChanges } from "./docs/dp-changes.mjs";
import { changesFor } from "./docs/dp-changes-data.mjs";
import { buildPracticePaper } from "./docs/myp-math-practice.mjs";
import { SETS, TOPICS } from "./docs/myp-math-practice-data.mjs";
import { buildIduPaper, buildIduPoints, TASKS_A, TASKS_B } from "./docs/idu-mock.mjs";
import { buildPosterMypData } from "./posters/myp-data.mjs";
import { buildPosterDpQuadratics } from "./posters/dp-quadratics.mjs";
import { buildPosterSatGeometry } from "./posters/sat-geometry.mjs";
import { NAMES } from "./names.mjs";



const HERE = path.dirname(fileURLToPath(import.meta.url));
const SYLLABUS = JSON.parse(
  fs.readFileSync(path.resolve(HERE, "data/syllabus.json"), "utf8")
);
const OUT_DIR = path.resolve(HERE, "../../public/post-pdfs");

fs.mkdirSync(OUT_DIR, { recursive: true });

const JOBS = [
  [NAMES["myp-physics-formula-sheet"], buildPhysicsFormulas],
  [NAMES["myp-integrated-science-formula-sheet"], buildIntegrated],
  [NAMES["myp-units-of-measurement"], buildUnits],
  [NAMES["myp-chemistry-exam-topics"], out => buildTopicList("chemistry", out)],
  [NAMES["myp-physics-exam-topics"], out => buildTopicList("physics", out)],
  [NAMES["myp-biology-exam-topics"], out => buildTopicList("biology", out)],
  ...["biology", "chemistry", "physics"].map(subject => [NAMES[`myp-igcse-${subject}-checklist`], out => buildIgcseMypScience(subject, out)]),
  [NAMES["clp-hazard-symbols"], buildClp],
  [NAMES["lab-safety-guidelines"], buildSafety],
  // MYP mathematics — topical practice, Set A
  ...TOPICS.map(topic => [
    NAMES[SETS[topic].slug],
    out => buildPracticePaper({ set: SETS[topic], outPath: out }),
  ]),
  // MYP interdisciplinary learning: two mock papers, one response-points booklet
  [NAMES["myp-idu-mock-set-a-nov-2026"], out => buildIduPaper({ set: "A", tasks: TASKS_A, outPath: out })],
  [NAMES["myp-idu-mock-set-b-nov-2026"], out => buildIduPaper({ set: "B", tasks: TASKS_B, outPath: out })],
  [NAMES["myp-idu-mock-nov-2026-points"], buildIduPoints],
  // Study posters: one sheet each, greyscale line art
  [NAMES["myp-data-reading-graphs-poster"], buildPosterMypData],
  [NAMES["dp-quadratics-three-forms-poster"], buildPosterDpQuadratics],
  [NAMES["sat-geometry-given-or-known-poster"], buildPosterSatGeometry],
  // DP mathematics (current guides, first assessment 2021)
  [NAMES["dp-math-syllabus-topic-list"]["aa-sl"], out => buildSyllabusList({ course: "aa-sl", rows: SYLLABUS.AA, outPath: out })],
  [NAMES["dp-math-syllabus-topic-list"]["aa-hl"], out => buildSyllabusList({ course: "aa-hl", rows: SYLLABUS.AA, outPath: out })],
  [NAMES["dp-math-syllabus-topic-list"]["ai-sl"], out => buildSyllabusList({ course: "ai-sl", rows: SYLLABUS.AI, outPath: out })],
  [NAMES["dp-math-syllabus-topic-list"]["ai-hl"], out => buildSyllabusList({ course: "ai-hl", rows: SYLLABUS.AI, outPath: out })],
  // DP mathematics (2027 teaching, first assessment 2029)
  [NAMES["dp-math-transition-2027-2029"], buildTransition],
  [NAMES["dp-math-ia-criteria-2029"], buildIA],
  [NAMES["dp-math-aa-sl-content-changes"], out => buildContentChanges({ course: "AA", level: "SL", changes: changesFor("AA", "SL"), outPath: out })],
  [NAMES["dp-math-aa-hl-content-changes"], out => buildContentChanges({ course: "AA", level: "HL", changes: changesFor("AA", "HL"), outPath: out })],
  [NAMES["dp-math-ai-sl-content-changes"], out => buildContentChanges({ course: "AI", level: "SL", changes: changesFor("AI", "SL"), outPath: out })],
  [NAMES["dp-math-ai-hl-content-changes"], out => buildContentChanges({ course: "AI", level: "HL", changes: changesFor("AI", "HL"), outPath: out })],
];

/** Wait for the write stream behind PDFKit to finish before reporting. */
const waitForFile = (file, timeoutMs = 8000) =>
  new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (fs.existsSync(file) && fs.statSync(file).size > 2000) return resolve();
      if (Date.now() - started > timeoutMs) return reject(new Error(`timed out writing ${file}`));
      setTimeout(tick, 60);
    };
    tick();
  });

for (const [name, build] of JOBS) {
  const out = path.join(OUT_DIR, name);
  if (fs.existsSync(out)) fs.unlinkSync(out);
  build(out);
  await waitForFile(out);
  const kb = (fs.statSync(out).size / 1024).toFixed(0);
  console.log(`${name.padEnd(38)} ${kb} KB`);
}

console.log(`\n${JOBS.length} resources written to public/post-pdfs`);
