/**
 * DP mathematics internal assessment (the exploration) for the courses examined
 * from 2029: the four criteria, the strands, the mark totals and the 30 hours.
 *
 * Source: DP mathematics: third curriculum review report (July 2026), pp. 17-18,
 * Table 2, and the inquiry process on p. 5.
 */
import fs from "node:fs";
import { createDoc, finish, MARGIN, CONTENT_W, COLOR, hr, table, stampFooter, titleBox, heading, para, note, bulletList } from "../lib.mjs";
import { QUOTES } from "../content.mjs";

export const CRITERIA = [
  {
    code: "A",
    name: "Problem specification",
    marks: 4,
    strands: ["Problem in context", "Desired outcomes"],
    body: "Framing an area of interest as a specific mathematical problem. The context, and what the student intends to achieve, are both stated. This criterion exists in internal assessment only: an examination question has already been specified for the candidate.",
  },
  {
    code: "B",
    name: "Abstraction",
    marks: 6,
    strands: ["Assumptions", "Selected techniques and tools", "Mathematical form"],
    body: "Choosing mathematical methods or data, abstracting to mathematical form and forming plans to solve the problem. Assumptions are stated, techniques and tools are selected with a reason, and the problem is expressed mathematically.",
  },
  {
    code: "C",
    name: "Computation",
    marks: 4,
    strands: ["Calculations", "Mathematical communication"],
    body: "Carrying out computations, by hand or with technology, and communicating the mathematics so that the reader can follow it.",
  },
  {
    code: "D",
    name: "Interpretation",
    marks: 6,
    strands: ["Interpretation of results", "Evaluation of desired outcomes", "Refinement"],
    body: "Evaluating results through critical thinking, for accuracy and relevance, and refining the approach in the light of what the results show.",
  },
];

export function buildIA(outPath) {
  const doc = createDoc({
    title: "DP Maths internal assessment criteria 2029",
    subject: "IB DP mathematics exploration criteria from 2029",
    keywords: "IB DP maths IA, internal assessment criteria, exploration, 2029",
    quotes: QUOTES.dpIA,
    outputPath: outPath,
  });
  doc._meta.noHead = true;
  doc._meta.customChrome = true;
  doc.pipe(fs.createWriteStream(outPath));

  const box = [
    { text: "DP mathematics: internal assessment criteria" },
    { text: "First teaching August 2027 · applies from first assessment May 2029" },
    { text: "IBMC · ibmc.pk" },
  ];

  let y = titleBox(doc, MARGIN.top, { lines: box }) + 14;

  y = para(
    doc,
    "The exploration is the internal assessment for both courses, at SL and HL. The criteria below apply from first assessment in 2029, and are the same for SL and HL. They are not yet in force: candidates sitting the current guides, up to and including November 2028, are marked against the existing five criteria.",
    y,
    { size: 8.6, gap: 10 }
  );

  y = heading(doc, "The four criteria", y, { size: 9.6 });

  y = table(doc, {
    y,
    cols: [{ w: 26 }, { w: 132 }, { w: 34 }, { w: CONTENT_W - 192 }],
    header: ["", "Criterion", "Marks", "What the student does"],
    rows: CRITERIA.map(c => [
      { text: c.code, bold: true },
      { text: c.name, bold: true },
      String(c.marks),
      c.body,
    ]),
    size: 7.7,
    padY: 4,
    bottom: 640,
  });
  y += 4;
  y = para(doc, "Total: 20 marks, SL and HL.", y, { size: 8, gap: 12, color: COLOR.muted });

  y = heading(doc, "Strands within each criterion", y, { size: 9.6 });
  y = table(doc, {
    y,
    cols: [{ w: 158 }, { w: CONTENT_W - 158 }],
    header: ["Criterion", "Strands"],
    rows: CRITERIA.map(c => [{ text: `${c.code}: ${c.name}`, bold: true }, { lines: c.strands }]),
    size: 7.7,
    padY: 3.4,
    bottom: 660,
  });
  y += 12;

  y = heading(doc, "The inquiry process behind the criteria", y, { size: 9.6 });
  y = para(
    doc,
    "The criteria follow the four stages of the DP mathematics inquiry process, in order. An exploration that works through them in sequence will usually address every criterion.",
    y,
    { size: 8.2, gap: 6 }
  );
  y = table(doc, {
    y,
    cols: [{ w: 96 }, { w: CONTENT_W - 96 }],
    header: ["Stage", "What it means"],
    rows: [
      ["Problem specification", "Posing and framing mathematical questions."],
      ["Abstraction", "Choosing mathematical methods or data, abstracting to mathematical form and forming plans to solve problems."],
      ["Computation", "Carrying out computations, either by hand or with technology."],
      ["Interpretation", "Evaluating results through critical thinking, for accuracy and relevance."],
    ],
    size: 7.7,
  });
  y += 12;

  y = heading(doc, "Time and submission", y, { size: 9.6 });
  y = bulletList(
    doc,
    [
      "Each course has 30 hours of recommended teaching time for internal assessment.",
      "Ten of those hours are allocated for students to prepare their written submission.",
      "The 30 hours replace what was previously designated as the toolkit, and can be used for similar inquiry-based activities: they should strengthen conceptual understanding, problem-solving, and the skills the exploration requires.",
      "SL and HL are graded against the same criteria.",
      "A maximum word count is used instead of a page count; the guides state what is counted and what is not (mathematical notation, for example, is not).",
      "Students are encouraged to use the mathematics they have learned in the course to date rather than to go beyond it.",
    ],
    y,
    { size: 8.1, gap: 2.6 }
  );

  y = note(
    doc,
    "Source",
    "IB Diploma Programme, DP mathematics: third curriculum review report (July 2026), pp. 5, 7 and 17-18. Detailed descriptors are published in the subject guides (February 2027); the criteria above are the overview the report gives in Table 2.",
    y + 6,
    { size: 7.6 }
  );

  stampFooter(doc, doc.bufferedPageRange().count);
  return finish(doc, outPath);
}
