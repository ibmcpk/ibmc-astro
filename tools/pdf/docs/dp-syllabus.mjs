/**
 * Prints a DP mathematics syllabus topic list in the IBMC house style:
 * a hairline title box at the top of each page and a plain footer.
 */
import fs from "node:fs";
import { createDoc, finish, MARGIN, CONTENT_W, CONTENT_BOTTOM, COLOR, hr, table, stampFooter, titleBox, heading, para, note, bulletList, mixedText } from "../lib.mjs";
import { QUOTES } from "../content.mjs";


const TOPIC_NAMES = {
  1: "Number and algebra",
  2: "Functions",
  3: "Geometry and trigonometry",
  4: "Statistics and probability",
  5: "Calculus",
};

/* AI reorders the topics, so its numbering is looked up rather than assumed. */
const AI_ORDER = {
  1: "Number and algebra",
  2: "Functions",
  3: "Geometry and trigonometry",
  4: "Statistics and probability",
  5: "Calculus",
};

const COURSES = {
  "aa-sl": {
    code: "AA",
    level: "SL",
    title: "Mathematics: analysis and approaches SL",
    hours: { 1: 19, 2: 21, 3: 25, 4: 27, 5: 28 },
    total: "150 hours, including 30 for the exploration",
    papers: "Paper 1 (no technology) and Paper 2 (technology required), 90 minutes each, 80 marks each.",
  },
  "aa-hl": {
    code: "AA",
    level: "HL",
    title: "Mathematics: analysis and approaches HL",
    hours: { 1: 39, 2: 32, 3: 51, 4: 33, 5: 55 },
    total: "240 hours, including 30 for the exploration",
    papers: "Paper 1 (no technology) and Paper 2 (technology required), 120 minutes each, 110 marks each; Paper 3 (technology required), 75 minutes, 55 marks.",
  },
  "ai-sl": {
    code: "AI",
    level: "SL",
    title: "Mathematics: applications and interpretation SL",
    hours: { 1: 16, 2: 31, 3: 18, 4: 36, 5: 19 },
    total: "150 hours, including 30 for the exploration",
    papers: "Paper 1 and Paper 2, 90 minutes each, 80 marks each, technology required in both.",
  },
  "ai-hl": {
    code: "AI",
    level: "HL",
    title: "Mathematics: applications and interpretation HL",
    hours: { 1: 29, 2: 42, 3: 46, 4: 52, 5: 41 },
    total: "240 hours, including 30 for the exploration",
    papers: "Paper 1 and Paper 2, 120 minutes each, 110 marks each; Paper 3, 75 minutes, 55 marks; technology required in all three.",
  },
};

/**
 * @param {object} opts
 * @param {string} opts.course  key of COURSES
 * @param {Array}  opts.rows    [{ level: 'SL'|'AHL', code: '1.1', title }]
 * @param {string} opts.outPath
 */
export function buildSyllabusList({ course, rows, outPath }) {
  const cfg = COURSES[course];
  const counts = { SL: rows.filter(r => r.level === "SL").length, HL: rows.length };
  const doc = createDoc({
    title: `DP ${cfg.code} ${cfg.level} syllabus topic list`,
    subject: `IB DP mathematics ${cfg.code} ${cfg.level} syllabus overview`,
    keywords: "IB DP maths, syllabus, topic list, AA, AI",
    quotes: QUOTES.dpSyllabus,
    outputPath: outPath,
  });
  doc.pipe(fs.createWriteStream(outPath));

  doc._meta.noHead = true;
  doc._meta.customChrome = true;
  const boxLines = [
    { text: `${cfg.title} · syllabus topic list` },
    { text: "First assessment 2021 · last assessment November 2028" },
    { text: "IBMC · ibmc.pk" },
  ];

  let y = titleBox(doc, MARGIN.top, { lines: boxLines }) + 14;

  y = para(
    doc,
    "Every sub-topic in the syllabus, in the guide's own numbering, with its level. SL sub-topics form the core; those marked AHL are additional higher level content. All topics are compulsory.",
    y,
    { size: 8.4, gap: 8 }
  );

  // An SL sheet prints the SL sub-topics only; an HL sheet prints the whole
  // course, SL first and then AHL, because HL students are examined on both.
  const shown = rows.filter(r => cfg.level === "HL" || r.level === "SL");

  for (const topic of [1, 2, 3, 4, 5]) {
    const items = shown.filter(r => r.code.startsWith(`${topic}.`));
    if (!items.length) continue;
    const name = (cfg.code === "AI" ? AI_ORDER : TOPIC_NAMES)[topic];

    if (y > CONTENT_BOTTOM - 90) {
      doc.addPage();
      y = titleBox(doc, MARGIN.top, { lines: [boxLines[0], boxLines[1], boxLines[2]] }) + 14;
    }

    y = heading(doc, `Topic ${topic} — ${name}  ·  ${cfg.hours[topic]} h`, y, { size: 9.5 });

    y = table(doc, {
      y,
      cols: [{ w: 52 }, { w: 62 }, { w: CONTENT_W - 114 }],
      header: ["Code", "Level", "Sub-topic"],
      rows: items.map(r => [r.code, r.level === "AHL" ? "AHL" : "SL", r.title]),
      size: 7.6,
      padY: 2.6,
      bottom: CONTENT_BOTTOM - 34,
    });
    y += 10;
  }

  if (y > CONTENT_BOTTOM - 60) {
    doc.addPage();
    y = MARGIN.top;
  }
  y = note(doc, "Teaching hours", cfg.total + ". " + cfg.papers, y, { size: 7.8 });
  hr(doc, y, { color: COLOR.rule });
  doc
    .font("italic")
    .fontSize(6.6)
    .fillColor(COLOR.muted)
    .text(
      `Source: IB Diploma Programme ${cfg.title} subject guide (first assessment 2021). Wording is the IB's own; layout and design belong to IBMC (ibmc.pk). Topic titles are abridged from the syllabus content cells for legibility.`,
      MARGIN.left,
      y + 4,
      { width: CONTENT_W, lineGap: 1.3 }
    );

  stampFooter(doc, doc.bufferedPageRange().count);
  return finish(doc, outPath);
}
