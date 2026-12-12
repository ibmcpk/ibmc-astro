/**
 * Study poster 1 — MYP: reading a data set, and reading the graph of one.
 *
 * One A4 sheet, meant for a wall. Everything on it is curriculum content of the
 * MYP standard mathematics course, written for this site. The two worked sets
 * are invented so the arithmetic can be followed at a glance; the truncation
 * example is the standard one, drawn rather than photographed.
 */
import fs from "node:fs";
import {
  posterDoc,
  finishPoster,
  head,
  section,
  text,
  panel,
  axis,
  guide,
  node,
  figLabel,
  tickLabel,
  PAD,
  W,
  FLOOR,
  GREY,
} from "./kit.mjs";

const ONE = [2, 3, 3, 4, 4, 4, 5, 5, 6, 9];

export function buildPosterMypData(outPath) {
  const doc = posterDoc({
    title: "MYP Standard Math — Reading Data, Reading Graphs",
    subject: "Mean, median, mode and range, outliers, and how a graph can mislead",
    keywords: "MYP mathematics, data handling, mean median mode, misleading graphs, statistics poster",
    quotes: ["Zero is a number, but it is not a quantity.", "Count what is countable; measure what is measurable."],
    outputPath: outPath,
  });
  doc.pipe(fs.createWriteStream(outPath));
  doc.page.margins.bottom = 0;

  let y = head(doc, {
    series: "IBMC · MYP standard mathematics · Study poster 1",
    index: 1,
    total: 3,
    title: "Reading data, reading graphs",
    lead: "Three averages, one outlier, and a graph that tells the truth and still misleads.",
  });

  /* ---------------------------------------------------------------- *
   * 1. The three averages
   * ---------------------------------------------------------------- */
  y = section(doc, "The three averages, on one set", y, { num: 1 });
  y = text(doc, "Ten students scored these marks out of ten:  2, 3, 3, 4, 4, 4, 5, 5, 6, 9.", y, { size: 9.6, gap: 2.4 });
  y += 7;

  const colW = (W - 2 * 10) / 3;
  const cardH = 104;
  const cards = [
    {
      label: "Mean",
      big: "4.5",
      work: "(2+3+3+4+4+4+5+5+6+9) ÷ 10",
      says: "The total shared equally. Every value counts, so one large value pulls it.",
    },
    {
      label: "Median",
      big: "4",
      work: "the middle of the ten ordered marks: (4+4) ÷ 2",
      says: "Half the class below, half above. One wild value barely moves it.",
    },
    {
      label: "Mode",
      big: "4",
      work: "4 appears three times — more than any other mark",
      says: "The commonest value. The only average that works for a category.",
    },
  ];

  cards.forEach((card, i) => {
    const x = PAD.left + i * (colW + 10);
    doc.save().lineWidth(0.8).strokeColor(GREY.rule).rect(x, y, colW, cardH).stroke().restore();
    doc
      .font("bold")
      .fontSize(7.2)
      .fillColor(GREY.soft)
      .text(card.label.toUpperCase(), x + 9, y + 8, { characterSpacing: 1, lineBreak: false });
    doc.font("bold").fontSize(26).fillColor(GREY.ink).text(card.big, x + 9, y + 18, { lineBreak: false });
    text(doc, card.work, y + 52, { x: x + 9, width: colW - 18, size: 7.4, color: GREY.soft, gap: 1.2 });
    text(doc, card.says, y + 74, { x: x + 9, width: colW - 18, size: 7.8, gap: 1.2 });
  });
  y += cardH + 7;

  y = text(doc, "Range = 9 − 2 = 7. Range measures spread, not centre: two classes can share a mean and differ completely in range.", y, {
    size: 8.4,
    color: GREY.soft,
  });
  y += 13;

  /* ---------------------------------------------------------------- *
   * 2. The outlier
   * ---------------------------------------------------------------- */
  y = section(doc, "What one outlier does", y, { num: 2 });

  const rowH = 17;
  const cols = [PAD.left, PAD.left + 232, PAD.left + 330, PAD.left + 414];
  const tableTop = y;
  doc.save().rect(PAD.left, tableTop, W, rowH).fill(GREY.wash).restore();
  ["The set", "Mean", "Median", "Mode"].forEach((h, i) => {
    doc.font("bold").fontSize(7.6).fillColor(GREY.ink).text(h, cols[i] + 8, tableTop + 5, { lineBreak: false });
  });
  [
    ["2, 3, 3, 4, 4, 4, 5, 5, 6, 9", "4.5", "4", "4"],
    ["… the 9 corrected to 69", "10.5", "4", "4"],
  ].forEach((row, r) => {
    const ry = tableTop + rowH * (r + 1);
    doc.save().lineWidth(0.4).strokeColor(GREY.hair).moveTo(PAD.left, ry).lineTo(PAD.left + W, ry).stroke().restore();
    row.forEach((cell, i) => {
      doc
        .font(i === 0 ? "body" : "bold")
        .fontSize(8.8)
        .fillColor(i === 0 ? GREY.body : GREY.ink)
        .text(cell, cols[i] + 8, ry + 4, { lineBreak: false });
    });
  });
  const tableH = rowH * 3;
  doc.save().lineWidth(0.8).strokeColor(GREY.rule).rect(PAD.left, tableTop, W, tableH).stroke().restore();
  y = tableTop + tableH + 8;

  y = text(doc, "One score of 69 lifts the mean six marks and leaves the median and mode untouched — which is why house prices are quoted as medians.", y, {
    size: 8.4,
    color: GREY.soft,
  });
  y += 13;

  /* ---------------------------------------------------------------- *
   * 3. Drawn
   * ---------------------------------------------------------------- */
  y = section(doc, "One set of data, drawn twice", y, { num: 3 });

  const chartH = Math.min(136, FLOOR - y - 200);
  const chartTop = y;
  panel(doc, PAD.left, chartTop, W, chartH, { label: "Marks out of ten" });

  const ox = PAD.left + 48;
  const oy = chartTop + chartH - 26;
  const plotH = chartH - 62;
  const plotW = 200;
  axis(doc, ox, oy, ox, oy - plotH - 12, { color: GREY.rule });
  axis(doc, ox, oy, ox + plotW + 8, oy, { color: GREY.rule });

  const counts = new Map();
  ONE.forEach(m => counts.set(m, (counts.get(m) || 0) + 1));
  const step = plotW / 9;
  [...counts.entries()].forEach(([mark, n], i) => {
    const bx = ox + 8 + i * step;
    const bh = (n / 3) * plotH;
    doc.save().lineWidth(0.9).strokeColor(GREY.ink).rect(bx, oy - bh, 13, bh).stroke().restore();
    doc.font("body").fontSize(6.8).fillColor(GREY.ink).text(String(n), bx + 4, oy - bh - 9, { lineBreak: false });
    tickLabel(doc, mark, bx + 6.5, oy + 5, { width: 20, size: 6.6 });
  });

  // dot plot on the right: one dot per student
  const dx = PAD.left + 300;
  const dBase = oy;
  figLabel(doc, "the same ten marks, one dot each", dx, chartTop + 20, { align: "left", width: 200, size: 7.4, color: GREY.soft });
  axis(doc, dx, dBase, dx + 196, dBase, { color: GREY.rule });
  const marks = [2, 3, 4, 5, 6, 9];
  marks.forEach((m, i) => {
    const cxx = dx + 14 + i * 32;
    doc.save().lineWidth(0.4).strokeColor(GREY.hair).moveTo(cxx, dBase - 3).lineTo(cxx, dBase + 3).stroke().restore();
    tickLabel(doc, m, cxx, dBase + 5, { width: 20, size: 6.6 });
    for (let k = 0; k < (counts.get(m) ?? 0); k++) node(doc, cxx, dBase - 8 - k * 8.6, { r: 1.85 });
  });

  y = chartTop + chartH + 7;
  y = text(doc, "Bars give the shape at a glance; the dot plot holds every value, which is what you need before a median can be found.", y, {
    size: 8.4,
    color: GREY.soft,
  });
  y += 13;

  /* ---------------------------------------------------------------- *
   * 4. Misleads
   * ---------------------------------------------------------------- */
  y = section(doc, "How a graph misleads", y, { num: 4 });

  const cell = (W - 14) / 2;
  const misH = Math.max(128, Math.min(146, FLOOR - y - 22));
  const my = y;

  doc.save().lineWidth(0.8).strokeColor(GREY.rule).rect(PAD.left, my, cell, misH).stroke().restore();
  doc
    .font("bold")
    .fontSize(7.2)
    .fillColor(GREY.soft)
    .text("A TRUNCATED AXIS", PAD.left + 9, my + 8, { characterSpacing: 0.9, lineBreak: false });
  {
    const gx = PAD.left + 34;
    const gy = my + misH - 46;
    axis(doc, gx, gy, gx, my + 26, { color: GREY.rule });
    axis(doc, gx, gy, gx + 132, gy, { color: GREY.rule });
    [500, 550, 600].forEach((v, i) => {
      const ly = gy - i * 27;
      doc
        .font("body")
        .fontSize(6.2)
        .fillColor(GREY.soft)
        .text(String(v), gx - 30, ly - 5, { width: 26, align: "right", lineBreak: false });
      doc.save().lineWidth(0.4).strokeColor(GREY.hair).moveTo(gx, ly).lineTo(gx + 128, ly).stroke().restore();
    });
    [
      ["Mon", 0.55],
      ["Tue", 0.78],
    ].forEach(([d, f], i) => {
      const bx = gx + 28 + i * 52;
      const bh = f * 62;
      doc.save().lineWidth(1).strokeColor(GREY.ink).rect(bx, gy - bh, 24, bh).stroke().restore();
      tickLabel(doc, d, bx + 12, gy + 5, { width: 40, size: 6.6 });
    });
  }
  figLabel(doc, "Both bars start at 500, so Tuesday looks half again as tall.", PAD.left + cell / 2, my + misH - 22, {
    size: 7,
    color: GREY.soft,
    width: cell - 18,
  });

  const rx = PAD.left + cell + 14;
  doc.save().lineWidth(0.8).strokeColor(GREY.rule).rect(rx, my, cell, misH).stroke().restore();
  doc
    .font("bold")
    .fontSize(7.2)
    .fillColor(GREY.soft)
    .text("ASK OF ANY GRAPH", rx + 9, my + 8, { characterSpacing: 0.9, lineBreak: false });
  {
    const qs = [
      "Does the vertical axis start at zero?",
      "Are the bars wider than the gaps between them?",
      "Is the picture drawn to the same scale both ways?",
      "Which average is quoted, and does the shape justify it?",
      "Compared with the total, or with the percentage?",
    ];
    let qy = my + 24;
    qs.forEach(q => {
      doc.save().lineWidth(0.4).strokeColor(GREY.hair).moveTo(rx + 10, qy + 8).lineTo(rx + cell - 10, qy + 8).stroke().restore();
      qy = text(doc, q, qy, { x: rx + 10, width: cell - 20, size: 7.8, gap: 1.2 }) + 4;
    });
    text(doc, "A truthful number can be drawn dishonestly: the choice of axis is an argument, not a fact.", my + misH - 26, {
      x: rx + 10,
      width: cell - 20,
      size: 7.2,
      color: GREY.soft,
    });
  }

  y = my + misH + 8;

  /* ---------------------------------------------------------------- *
   * Closing line
   * ---------------------------------------------------------------- */
  doc.save().lineWidth(0.5).strokeColor(GREY.hair).moveTo(PAD.left, y).lineTo(PAD.left + W, y).stroke().restore();
  y += 6;
  doc
    .font("bold")
    .fontSize(7.4)
    .fillColor(GREY.soft)
    .text("MEAN = TOTAL ÷ HOW MANY", PAD.left, y, { characterSpacing: 0.7, lineBreak: false });
  doc
    .font("bold")
    .fontSize(7.4)
    .fillColor(GREY.soft)
    .text("RANGE = GREATEST − SMALLEST", PAD.left, y, { width: W, align: "right", characterSpacing: 0.7, lineBreak: false });
  doc
    .font("italic")
    .fontSize(6.8)
    .fillColor(GREY.soft)
    .text("IBMC study poster 1 of 3 · these notes are written for ibmc.pk and are not an IB publication", PAD.left, y + 12, {
      width: W,
      lineBreak: false,
    });

  return finishPoster(doc, outPath);
}
