/**
 * DP mathematics content changes, one sheet per course and level.
 *
 * Every line comes from the removal, clarification and addition tables of the
 * third curriculum review report (July 2026). Wording is kept close to the report.
 */
import fs from "node:fs";
import { createDoc, finish, MARGIN, CONTENT_W, COLOR, hr, table, stampFooter, titleBox, heading, para, note, bulletList } from "../lib.mjs";
import { QUOTES } from "../content.mjs";

/**
 * changes[course][level] = {
 *   removed:   [{ topic, detail }],
 *   added:     [{ topic, detail }],
 *   clarified: [{ topic, detail }],
 *   structure: string,
 * }
 */
export function buildContentChanges({ course, level, changes, outPath }) {
  const name = course === "AA" ? "analysis and approaches" : "applications and interpretation";
  const title = `Mathematics: ${name} ${level}`;
  const key = course.toLowerCase();

  const doc = createDoc({
    title: `DP ${course} ${level} content changes`,
    subject: `IB DP mathematics ${course} ${level}: what leaves the syllabus in 2029`,
    keywords: `IB DP maths ${course} ${level}, 2027 curriculum, content changes`,
    quotes: course === "AA" ? QUOTES.dpChangesAA : QUOTES.dpChangesAI,
    outputPath: outPath,
  });
  doc._meta.noHead = true;
  doc._meta.customChrome = true;
  doc.pipe(fs.createWriteStream(outPath));

  const box = [
    { text: `${title} · content changes` },
    { text: "First teaching August 2027 · first assessment May 2029" },
    { text: "IBMC · ibmc.pk" },
  ];

  let y = titleBox(doc, MARGIN.top, { lines: box }) + 14;

  y = para(
    doc,
    `What is withdrawn from ${course} ${level}, what is added and what the guide now words differently. Read this against the current guide: anything not listed here remains examinable, and the wording of the remaining syllabus is unchanged.`,
    y,
    { size: 8.5, gap: 10 }
  );

  const section = (label, rows, intro) => {
    if (!rows.length) return;
    // keep a heading with at least its first two rows
    if (y > 600) {
      doc.addPage();
      y = titleBox(doc, MARGIN.top, { lines: box }) + 14;
    }
    y = heading(doc, label, y, { size: 9.4 });
    if (intro) y = para(doc, intro, y, { size: 7.8, gap: 5, color: COLOR.muted });
    // one sheet, one level: rows that apply to both levels are stated in the
    // intro rather than repeated as a column on every line
    y = table(doc, {
      y,
      cols: [{ w: 112 }, { w: CONTENT_W - 112 }],
      header: ["Area", "Change"],
      rows: rows.map(r => [r.topic, r.detail]),
      size: 7.6,
      padY: 3,
      bottom: 690,
    });
    y += 12;
  };

  const scope = `Changes the report marks as applying to both SL and HL are included, since they apply to ${level} too.`;
  section("Withdrawn", changes.removed, `Content that leaves the syllabus at ${level}. ${scope}`);
  section("Added", changes.added, `Content that is new at ${level}. ${scope}`);
  section(
    "Reworded or clarified",
    changes.changed,
    `The content stays, but the guide now words it differently or states it explicitly. ${scope}`
  );

  y = heading(doc, `Assessment at ${level}`, y, { size: 9.4 });
  y = bulletList(doc, changes.assessment, y, { size: 8, gap: 2.4 });
  y += 8;

  if (y < 690) {
    y = note(
      doc,
      "Source",
      `IB Diploma Programme — ${title}: third curriculum review report (July 2026). The report's own tables are reproduced in substance; consult it for the exact wording of every row.`,
      y,
      { size: 7.6 }
    );
  }

  stampFooter(doc, doc.bufferedPageRange().count);
  return finish(doc, outPath);
}
