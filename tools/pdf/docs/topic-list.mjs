/**
 * MYP exam topic lists (guide pp. 50–52).
 */
import fs from "node:fs";
import { createDoc, finish, table, MARGIN, CONTENT_W } from "../lib.mjs";
import { titleBlock, heading, para, note, sourceNote } from "../layout.mjs";
import { TOPICS, QUOTES } from "../content.mjs";

const WHAT_THE_IB_SAYS =
  "“These topics define the examinable subject matter for MYP on-screen examinations. In their local development of the MYP curriculum, schools are not limited to these topics. This list does not constitute an exclusive IB-approved curriculum for MYP years 4–5.”";

const SUBJECTS = {
  chemistry: {
    file: "myp-chemistry-exam-topics",
    title: "MYP Chemistry Exam Topic List",
    lead: "The seven chemistry topic areas the IB names as the examinable subject matter for MYP on-screen examinations, reproduced in full.",
    quotes: QUOTES.chemistry,
    extra: [
      [
        "What the examination provides",
        "An age-appropriate interactive version of the IUPAC periodic table used in Diploma Programme examinations is available on screen, with all relative atomic masses rounded to the nearest whole number except copper and chlorine. Metric multipliers are also provided. Any other data required is given within the question, so nothing needs to be memorised from a data table.",
      ],
      [
        "How the marks fall",
        "The paper is built from three tasks: knowing and understanding (25 marks, criterion A), investigation skills (50 marks, criteria B and C) and applying science (25 marks, criterion D).",
      ],
    ],
  },
  physics: {
    file: "myp-physics-exam-topics",
    title: "MYP Physics Exam Topic List",
    lead: "The six physics topic areas the IB names as the examinable subject matter for MYP on-screen examinations, reproduced in full.",
    quotes: QUOTES.physics,
    extra: [
      [
        "What the examination provides",
        "Symbols, units and equations are provided on screen, along with metric multipliers and an interactive IUPAC periodic table. Any other data required is given within the question.",
      ],
      [
        "How the marks fall",
        "Knowing and understanding (25, criterion A); investigation skills (50, criteria B and C); applying science (25, criterion D).",
      ],
    ],
  },
  biology: {
    file: "myp-biology-exam-topics",
    title: "MYP Biology Exam Topic List",
    lead: "The nine biology topic areas the IB names as the examinable subject matter for MYP on-screen examinations, reproduced in full.",
    quotes: QUOTES.biology,
    extra: [
      [
        "What the examination provides",
        "Symbols, units and equations are provided where appropriate, together with metric multipliers and an interactive IUPAC periodic table. Any other data required is given within the question.",
      ],
      [
        "How the marks fall",
        "Knowing and understanding (25, criterion A); investigation skills (50, criteria B and C); applying science (25, criterion D).",
      ],
    ],
  },
};

export function buildTopicList(subject, outPath) {
  const cfg = SUBJECTS[subject];
  const doc = createDoc({
    title: cfg.title,
    subject: `MYP sciences (${subject}) topic list for on-screen examinations`,
    keywords: `MYP ${subject} exam topics, IB MYP sciences, eAssessment topic list`,
    quotes: cfg.quotes,
  });
  doc.pipe(fs.createWriteStream(outPath));

  let y = titleBlock(doc, {
    kicker: "IBMC · MYP Sciences",
    title: cfg.title,
    lead: cfg.lead,
    meta: "For MYP years 4–5 · print A4 · two sides",
  });

  y = note(doc, "What the IB says", WHAT_THE_IB_SAYS, y, { size: 7.9 });

  y = heading(doc, "Topic areas", y);

  y = table(doc, {
    y,
    cols: [{ w: 132 }, { w: CONTENT_W - 132 }],
    header: ["Topic area", "Topics named by the IB"],
    rows: TOPICS[subject].map(([name, items]) => [{ text: name, bold: true }, { lines: items }]),
    size: 7.8,
    padY: 4,
  });
  y += 8;

  cfg.extra.forEach(([label, text]) => {
    y = note(doc, label, text, y, { size: 7.9 });
  });

  sourceNote(doc, y, { pages: "pp. 50–53" });
  return finish(doc, outPath);
}
