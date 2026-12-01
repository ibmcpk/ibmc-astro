/**
 * MYP physics formula sheet (guide pp. 55–56).
 */
import fs from "node:fs";
import path from "node:path";
import { createDoc, finish, table } from "../lib.mjs";
import { titleBlock, heading, para, note, sourceNote } from "../layout.mjs";
import { PHYSICS_FORMULAS, QUOTES } from "../content.mjs";

export function buildPhysicsFormulas(outPath) {
  const doc = createDoc({
    title: "MYP Physics Formula Sheet",
    subject: "MYP sciences: equations provided in the on-screen examination",
    keywords: "MYP physics formula sheet, IB MYP sciences, eAssessment",
    quotes: QUOTES.physicsFormulas,
  });
  doc.pipe(fs.createWriteStream(outPath));

  let y = titleBlock(doc, {
    kicker: "IBMC · MYP Sciences",
    title: "MYP Physics Formula Sheet",
    lead: "The relationships listed in the IB MYP Sciences guide. Symbols, units and equations are provided in the on-screen examination.",
    meta: "For MYP years 4–5 · print A4 · one side",
  });

  y = note(
    doc,
    "How to use this sheet",
    "You are given these equations, so the marks are in choosing the right one, rearranging it and substituting with the correct units. Practise that, not memorising the sheet. Unless a question says otherwise, give final answers to three significant figures.",
    y
  );

  y = heading(doc, "Equations", y);

  const rows = PHYSICS_FORMULAS.map(([name, words, sym, unit]) => [
    { text: name, bold: true },
    words,
    sym === "—" ? "—" : { math: sym },
    { unit },
  ]);

  table(doc, {
    y,
    cols: [{ w: 92 }, { w: 232 }, { w: 96 }, { w: 79 }],
    header: ["Quantity", "In words", "Symbols", "Unit"],
    rows,
    size: 7.7,
    padY: 3.4,
  });

  y = note(
    doc,
    "Exam conventions",
    "Units refer to the SI system where possible. Mass is measured in kg but may also be given in g, and the tonne (t) = 1000 kg is used for larger masses. Volume is measured in dm³ but also in cm³. Temperature is measured in °C and pressure in Pa. Correct subscripts and superscripts are expected in every answer: a chemical formula written with missing subscripts is marked incorrect.",
    Math.max(doc.y + 8, 0)
  );

  sourceNote(doc, y, { pages: "pp. 54–56" });
  return finish(doc, outPath);
}
