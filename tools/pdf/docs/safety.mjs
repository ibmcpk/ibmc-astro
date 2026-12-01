/**
 * MYP science lab safety: the Laboratory Safety Institute's 40 suggestions,
 * as reproduced in the IB MYP Sciences guide, pp. 28–30.
 */
import fs from "node:fs";
import { createDoc, finish, twoColumnRun, MARGIN, CONTENT_W, COLOR, CONTENT_BOTTOM } from "../lib.mjs";
import { titleBlock, heading, para, note, sourceNote } from "../layout.mjs";
import { SAFETY_MINIMAL, SAFETY_MODERATE, QUOTES } from "../content.mjs";

const COL_W = (CONTENT_W - 18) / 2;

export function buildSafety(outPath) {
  const doc = createDoc({
    title: "MYP Science Laboratory Safety",
    subject: "The IB sciences guide laboratory safety checklist",
    keywords: "MYP science lab safety, laboratory safety guidelines, IB sciences guide",
    quotes: QUOTES.safety,
  });
  doc.pipe(fs.createWriteStream(outPath));

  let y = titleBlock(doc, {
    kicker: "IBMC · MYP Sciences",
    title: "Laboratory Safety in MYP Science",
    lead: "The Laboratory Safety Institute’s 40 suggestions for a safer lab, reproduced as the IB sciences guide sets them out — and the ones students are expected to follow.",
    meta: "For MYP years 1–5 · print A4 · two sides",
  });

  y = note(
    doc,
    "Where this comes from",
    "The IB guide sets four expectations for practical work — assess and manage the risk of potential hazards, keep laboratories safe and well equipped, make sure everyone knows the correct safety codes and procedures, and limit risk through class size and supervision. It then offers these guidelines, developed by the International Council of Associations for Science Education (ICASE) Safety Committee, as a way to meet them.",
    y,
    { size: 7.9 }
  );

  y = heading(doc, "Steps requiring minimal expense · 1–21", y);
  y = renderList(doc, SAFETY_MINIMAL, y, 1);
  y += 6;

  doc.addPage();
  y = MARGIN.top;
  y = heading(doc, "Steps requiring moderate expense · 22–40", y);
  y = renderList(doc, SAFETY_MODERATE, y, 22, { maxBottom: y + 330 });

  y = note(
    doc,
    "What this means for you",
    "Items 13, 15, 18 and 21 are the ones students meet every lesson: health and safety belongs in every pre-lab discussion, nobody works alone in a laboratory, no eating or drinking at the bench, and every work area is left as you would want to find it. Learn the labels, read the label, and ask before you mix anything.",
    y
  );

  sourceNote(doc, y, {
    pages: "pp. 28–30",
    extra: "Guidelines © Laboratory Safety Institute; reproduced in the IB guide.",
  });
  return finish(doc, outPath);
}

function renderList(doc, items, y, startNumber, { maxBottom = CONTENT_BOTTOM } = {}) {
  const size = 8.3;
  const measure = (item) => {
    doc.font("body").fontSize(size);
    return doc.heightOfString(item.text, { width: COL_W - 13, lineGap: 1.35 });
  };
  const draw = (item, x, cy, w) => {
    doc.font("bold").fontSize(size).fillColor(COLOR.muted).text(`${item.n}.`, x, cy, { width: 13, lineBreak: false });
    doc.font("body").fontSize(size).fillColor(COLOR.text).text(item.text, x + 13, cy, { width: w - 13, lineGap: 1.35 });
  };

  const numbered = items.map((text, i) => ({ n: startNumber + i, text }));
  return twoColumnRun(doc, numbered, y, { colW: COL_W, gutter: 18, measure, draw, gap: 5, bottom: maxBottom });
}
