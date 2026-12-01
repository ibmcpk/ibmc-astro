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
import { buildTopicList } from "./docs/topic-list.mjs";
import { buildClp } from "./docs/clp.mjs";
import { buildSafety } from "./docs/safety.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(HERE, "../../public/post-pdfs");

fs.mkdirSync(OUT_DIR, { recursive: true });

const JOBS = [
  ["physics-formula-sheet.pdf", buildPhysicsFormulas],
  ["integrated-sciences-formula-sheet.pdf", buildIntegrated],
  ["units-of-measurement.pdf", buildUnits],
  ["chemistry-exam-topics.pdf", out => buildTopicList("chemistry", out)],
  ["physics-exam-topics.pdf", out => buildTopicList("physics", out)],
  ["biology-exam-topics.pdf", out => buildTopicList("biology", out)],
  ["clp-hazard-symbols.pdf", buildClp],
  ["lab-safety-guidelines.pdf", buildSafety],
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
