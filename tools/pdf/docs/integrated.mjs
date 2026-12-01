/**
 * MYP integrated sciences formula sheet (guide p. 57), with the metric
 * multipliers the examination provides (p. 55).
 */
import fs from "node:fs";
import { createDoc, finish, table, mathText, mathWidth, hr, MARGIN, CONTENT_W, COLOR } from "../lib.mjs";
import { titleBlock, heading, note, sourceNote } from "../layout.mjs";
import { PHYSICS_FORMULAS, INTEGRATED_OMIT_ROWS, PREFIXES, QUOTES } from "../content.mjs";

/** Compact prefix strip: five across, two down, values set as 10⁶ etc. */
function prefixStrip(doc, y) {
  const colW = CONTENT_W / 5;
  const rows = [PREFIXES.slice(0, 5), PREFIXES.slice(5)];
  let cy = y;
  rows.forEach((row, ri) => {
    row.forEach(([name, abbr, val], i) => {
      const x = MARGIN.left + i * colW;
      // +4 puts every item on the same visual line whether or not it carries an exponent
      doc.font("bold").fontSize(7.8).fillColor(COLOR.text).text(abbr, x, cy + 4, { lineBreak: false });
      doc.font("body").fontSize(7.3).fillColor(COLOR.muted).text(name, x + 11, cy + 4.3, { lineBreak: false });
      // right-align the value inside the cell, less a gutter to the next column
      const vw = mathWidth(doc, val, 7.8);
      mathText(doc, val, x + colW - 44 - vw, cy + 9.9, { size: 7.8 });
    });
    cy += 15;
    if (ri === 0) hr(doc, cy - 4, { color: COLOR.rule, width: 0.4 });
  });
  return cy;
}

export function buildIntegrated(outPath) {
  const doc = createDoc({
    title: "MYP Integrated Sciences Formula Sheet",
    subject: "Equations and metric multipliers for MYP integrated sciences",
    keywords: "MYP integrated sciences formula sheet, IB MYP sciences",
    quotes: QUOTES.integrated,
  });
  doc.pipe(fs.createWriteStream(outPath));

  let y = titleBlock(doc, {
    kicker: "IBMC · MYP Sciences",
    title: "MYP Integrated Sciences Formula Sheet",
    lead: "For students registered for integrated sciences rather than a single science: the equation list the IB provides for that examination, plus the metric multipliers given in every science paper.",
    meta: "For MYP years 4–5 · print A4 · one side",
  });

  y = note(
    doc,
    "Who this is for",
    "A candidate registered for integrated sciences sits one examination covering all three sciences and cannot also be registered for a discrete biology, chemistry or physics paper. The list is shorter than the physics sheet: work, pressure, efficiency and mechanical power are not included.",
    y
  );

  y = heading(doc, "Metric multipliers", y, { size: 9.5 });
  y = prefixStrip(doc, y) + 6;

  y = heading(doc, "Equations", y, { size: 9.5 });

  const rows = PHYSICS_FORMULAS.filter((_, i) => !INTEGRATED_OMIT_ROWS.has(i)).map(([name, words, sym, unit]) => [
    { text: name, bold: true },
    words,
    sym === "—" ? "—" : { math: sym },
    { unit },
  ]);

  table(doc, {
    y,
    cols: [{ w: 96 }, { w: 226 }, { w: 98 }, { w: 79 }],
    header: ["Quantity", "In words", "Symbols", "Unit"],
    rows,
    size: 7.7,
    padY: 3.1,
  });
  y = doc.y + 6;

  sourceNote(doc, y, { pages: "pp. 50–57" });
  return finish(doc, outPath);
}
