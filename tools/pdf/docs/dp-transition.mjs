/**
 * DP mathematics transition sheet: teaching from August 2027, first assessment 2029.
 * Timeline only — no speculation, only what the third curriculum review report states.
 */
import fs from "node:fs";
import { createDoc, finish, MARGIN, CONTENT_W, CONTENT_BOTTOM, COLOR, hr, table, stampFooter, titleBox, heading, para, note, bulletList, mixedText } from "../lib.mjs";
import { QUOTES } from "../content.mjs";

export function buildTransition(outPath) {
  const doc = createDoc({
    title: "DP Maths transition 2027 and 2029",
    subject: "IB DP mathematics curriculum change timeline",
    keywords: "IB DP maths 2027, first assessment 2029, transition, AA, AI",
    quotes: QUOTES.dpTransition,
    outputPath: outPath,
  });
  doc._meta.noHead = true;
  doc._meta.customChrome = true;
  doc.pipe(fs.createWriteStream(outPath));

  const box = [
    { text: "DP mathematics: transition timeline" },
    { text: "First teaching August 2027 · first assessment May 2029" },
    { text: "IBMC · ibmc.pk" },
  ];

  let y = titleBox(doc, MARGIN.top, { lines: box }) + 14;

  y = para(
    doc,
    "The third curriculum review of DP mathematics replaces the guides that were first assessed in 2021. Students starting the two-year course in August 2027 sit the new papers in May 2029. Nothing changes for a student who sits their examinations before then.",
    y,
    { size: 8.6, gap: 10 }
  );

  y = heading(doc, "What happens when", y, { size: 9.6 });

  y = table(doc, {
    y,
    cols: [{ w: 96 }, { w: CONTENT_W - 96 }],
    header: ["Date", "What it means"],
    rows: [
      ["Feb 2027", "New subject guides, specimen papers and formula booklets published."],
      ["Apr 2027", "Exploration (internal assessment) exemplars published."],
      ["May 2027", "New teacher support materials (TSMs) published."],
      ["Nov 2028", "Final assessment sessions using the current guides. Paper 1, Paper 2 and Paper 3 are unchanged."],
      ["Aug 2027", "First teaching of the new courses."],
      ["May 2029", "First assessment of the new courses."],
    ],
    size: 7.8,
    padY: 4,
  });
  y += 12;

  y = heading(doc, "What stays the same", y, { size: 9.6 });
  y = bulletList(
    doc,
    [
      "Two courses remain: analysis and approaches, and applications and interpretation, each at SL and HL.",
      "The exploration remains the internal assessment, marked against the same criteria at SL and HL.",
      "Teaching hours are unchanged at 150 for SL and 240 for HL, including 30 hours for the exploration.",
      "SL is examined by Paper 1 and Paper 2; HL adds Paper 3.",
    ],
    y,
    { size: 8.2, gap: 2 }
  );
  y += 8;

  y = heading(doc, "What changes", y, { size: 9.6 });
  y = bulletList(
    doc,
    [
      "The syllabus is rebuilt around five broad areas with a shared \u201Cinquiry process\u201D — problem specification, abstraction, computation, interpretation.",
      "The exploration is marked against new criteria, and the submission is limited by word count rather than page count.",
      "Content is trimmed and reordered in both courses; several topics move level or leave the syllabus entirely.",
      "Papers change in structure and in the number of marks available.",
    ],
    y,
    { size: 8.2, gap: 2 }
  );
  y += 10;

  y = heading(doc, "Teaching hours in the new courses: analysis and approaches", y, { size: 9.6 });
  y = table(doc, {
    y,
    cols: [{ w: 210 }, { w: 70 }, { w: 70 }, { w: CONTENT_W - 350 }],
    header: ["Area", "AA SL", "AA HL", "Note"],
    rows: [
      ["Number and algebra", "19", "42", "Largest relative growth at HL"],
      ["Functions", "33", "46", ""],
      ["Geometry and trigonometry", "16", "35", "Vectors remain HL only"],
      ["Probability and statistics", "22", "28", ""],
      ["Calculus", "30", "59", "Includes differential equations and Maclaurin at HL"],
      ["Total", "120", "210", "Plus 30 hours for the exploration"],
    ],
    size: 7.8,
  });
  y += 10;

  y = heading(doc, "Teaching hours in the new courses: applications and interpretation", y, { size: 9.6 });
  y = table(doc, {
    y,
    cols: [{ w: 210 }, { w: 70 }, { w: 70 }, { w: CONTENT_W - 350 }],
    header: ["Area", "AI SL", "AI HL", "Note"],
    rows: [
      ["Functions", "31", "45", "First area in this course"],
      ["Number and algebra", "16", "27", ""],
      ["Geometry and trigonometry", "18", "45", "Graphs and networks belong here"],
      ["Probability and statistics", "36", "52", "The largest area at SL"],
      ["Calculus", "19", "41", ""],
      ["Total", "120", "210", "Plus 30 hours for the exploration"],
    ],
    size: 7.8,
  });
  y += 12;

  y = note(
    doc,
    "Source",
    "IB Diploma Programme, DP mathematics: third curriculum review report (July 2026). Dates, hours and assessment structure are quoted from that report; no further change has been announced.",
    y,
    { size: 7.6 }
  );

  stampFooter(doc, doc.bufferedPageRange().count);
  return finish(doc, outPath);
}
