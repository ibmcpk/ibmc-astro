/**
 * CLP hazard symbols for MYP science laboratories.
 *
 * The guide states that the updated CLP hazard symbols used in eAssessment are
 * taken from www.unece.org (p. 54), and its safety section requires warning
 * signs for particular hazards (p. 30). The symbol meanings below are the
 * harmonised CLP definitions (Regulation (EC) No 1272/2008, Annex V), which is
 * the GHS system the UN publishes.
 */
import fs from "node:fs";
import { createDoc, finish, MARGIN, CONTENT_W, CONTENT_BOTTOM, COLOR, hr, checkGlyphs } from "../lib.mjs";
import { titleBlock, heading, para, note, sourceNote } from "../layout.mjs";
import { CLP_MEANINGS, QUOTES } from "../content.mjs";
import { CLP, drawPictogram } from "../symbols.mjs";

const COLS = 3;
const CELL_W = (CONTENT_W - 2 * 12) / COLS;

export function buildClp(outPath) {
  const doc = createDoc({
    title: "CLP Hazard Symbols for MYP Science",
    subject: "The nine CLP/GHS hazard pictograms used in school laboratories",
    keywords: "CLP hazard symbols, GHS pictograms, MYP science safety, lab safety",
    quotes: QUOTES.clp,
  });
  doc.pipe(fs.createWriteStream(outPath));

  let y = titleBlock(doc, {
    kicker: "IBMC · MYP Sciences",
    title: "CLP Hazard Symbols",
    lead: "The nine pictograms used on chemical labels in IB MYP science laboratories, with what each one warns you about.",
    meta: "For MYP years 1–5 · print A4 · two sides",
  });

  y = note(
    doc,
    "Why these symbols",
    "The IB expects students to read the CLP hazard symbols used on laboratory chemicals: for eAssessment, the updated CLP symbols are taken from www.unece.org, and the safety guidance in the sciences guide requires warning signs to designate particular hazards. CLP is the European implementation of the UN’s Globally Harmonised System, so the nine shapes are the same worldwide.",
    y,
    { size: 8 }
  );

  y = heading(doc, "The nine symbols", y);

  for (let i = 0; i < CLP_MEANINGS.length; i += COLS) {
    const row = CLP_MEANINGS.slice(i, i + COLS);
    // measure the row first so it is never split
    const descs = row.map(([, , meaning]) => {
      doc.font("body").fontSize(7);
      return doc.heightOfString(meaning, { width: CELL_W, lineGap: 1.4 });
    });
    const iconSize = 62;
    const rowH = iconSize + 16 + Math.max(...descs) + 10;
    if (y + rowH > CONTENT_BOTTOM) {
      doc.addPage();
      y = MARGIN.top;
      y = heading(doc, "The nine symbols (continued)", y);
    }

    row.forEach(([id, name, meaning], ci) => {
      const x = MARGIN.left + ci * (CELL_W + 12);
      const meta = CLP.find(c => c.id === id);
      drawPictogram(doc, meta.symbol, x + CELL_W / 2 - iconSize / 2, y, iconSize);
      doc
        .font("bold")
        .fontSize(8.2)
        .fillColor(COLOR.text)
        .text(name, x, y + iconSize + 7, { width: CELL_W, align: "center" });
      doc
        .font("body")
        .fontSize(7)
        .fillColor(COLOR.muted)
        .text(meaning, x + 2, doc.y + 3, { width: CELL_W - 4, lineGap: 1.4, align: "left" });
    });

    y += rowH + 6;
  }

  /* ---- second page: what to do ---- */
  doc.addPage();
  y = MARGIN.top;
  y = heading(doc, "Reading a label", y);
  y = para(
    doc,
    "A chemical label carries the pictogram or pictograms for its hazards, a signal word — Danger for the more severe hazards, Warning for the less severe — and hazard and precautionary statements. Read all three before you open the bottle: two pictograms side by side can mean a combination the single symbols do not spell out.",
    y,
    { size: 8.4, gap: 8 }
  );

  y = heading(doc, "What each symbol asks of you", y);

  const rows = CLP_MEANINGS.map(([, name, meaning, action]) => [
    { text: name, bold: true },
    meaning,
    action,
  ]);

  y = tableRows(doc, y, rows);
  y += 10;

  y = note(
    doc,
    "In an MYP investigation",
    "The sciences guide asks you to assess and manage the risk of potential hazards before practical work, and requires every pre-lab discussion to consider health and safety. Naming the pictograms on the chemicals you will use — and stating what you will do about them — is the simplest way to show that thinking in Criterion B and C work.",
    y
  );

  sourceNote(doc, y, {
    pages: "pp. 28–30, 54",
    extra: "Pictogram meanings: CLP Regulation (EC) No 1272/2008, Annex V; symbols redrawn by IBMC.",
  });
  return finish(doc, outPath);
}

/** Simple three-column table used on the second page. */
function tableRows(doc, y, rows) {
  const cols = [96, 210, CONTENT_W - 306];
  const xOf = i => MARGIN.left + cols.slice(0, i).reduce((a, b) => a + b, 0);
  const padX = 6;
  const padY = 4;
  const size = 7.4;

  const head = ["Symbol", "Means", "So in the lab"];
  let cy = y;
  doc.save().rect(MARGIN.left, cy, CONTENT_W, 18).fill(COLOR.wash).restore();
  head.forEach((h, i) => {
    doc.font("bold").fontSize(7).fillColor(COLOR.muted).text(h, xOf(i) + padX, cy + 5, { width: cols[i] - padX * 2 });
  });
  cy += 18;
  hr(doc, cy, { color: COLOR.headRule, width: 0.7, x: MARGIN.left, w: CONTENT_W });

  rows.forEach((row, ri) => {
    const heights = row.map((c, i) => {
      doc.font(i === 0 ? "bold" : "body").fontSize(size);
      return doc.heightOfString(c.text ?? c, { width: cols[i] - padX * 2, lineGap: 1.3 });
    });
    const h = Math.max(...heights) + padY * 2;
    if (cy + h > CONTENT_BOTTOM) {
      doc.addPage();
      cy = MARGIN.top;
    }
    if (ri % 2 === 1) doc.save().rect(MARGIN.left, cy, CONTENT_W, h).fill("#f7f9fb").restore();
    row.forEach((c, i) => {
      doc
        .font(i === 0 ? "bold" : "body")
        .fontSize(size)
        .fillColor(COLOR.text)
        .text(c.text ?? c, xOf(i) + padX, cy + padY, { width: cols[i] - padX * 2, lineGap: 1.3 });
    });
    cy += h;
    hr(doc, cy, { color: COLOR.rule, width: 0.45, x: MARGIN.left, w: CONTENT_W });
  });
  return cy;
}
