/**
 * Study poster 2 — IBDP: the three forms of a quadratic, and what each one
 * hands you without any work.
 *
 * For the DP mathematics courses: the content is the standard course content
 * of both AA and AI (deducing the vertex from the completed square, the
 * discriminant and the number of roots, the factorised form and the roots).
 * The parabola is drawn from y = x² − 2x − 3 so every annotation on it is true
 * of that one curve.
 */
import fs from "node:fs";
import {
  posterDoc,
  finishPoster,
  head,
  section,
  text,
  formula,
  panel,
  axis,
  guide,
  node,
  figLabel,
  pointer,
  PAD,
  W,
  FLOOR,
  GREY,
} from "./kit.mjs";

export function buildPosterDpQuadratics(outPath) {
  const doc = posterDoc({
    title: "IBDP Math — Quadratics in Three Forms",
    subject: "General, factorised and completed-square form; the discriminant; the parabola",
    keywords: "IBDP mathematics, quadratics, discriminant, completing the square, vertex form poster",
    quotes: ["A curve is a line that has forgotten its manners.", "The shortest distance between two truths is a straight line."],
    outputPath: outPath,
  });
  doc.pipe(fs.createWriteStream(outPath));
  doc.page.margins.bottom = 0;

  let y = head(doc, {
    series: "IBMC · IBDP mathematics · Study poster 2",
    index: 2,
    total: 3,
    title: "Quadratics in three forms",
    lead: "The same curve, written three ways. Each form gives away a different feature before you do any algebra.",
  });

  /* ---------------------------------------------------------------- *
   * 1. The three forms
   * ---------------------------------------------------------------- */
  y = section(doc, "Three forms, three gifts", y, { num: 1 });

  const rows = [
    {
      form: "y = ax² + bx + c",
      name: "General",
      gift: "The y-intercept is c. Everything else has to be worked for.",
    },
    {
      form: "y = a(x − p)(x − q)",
      name: "Factorised",
      gift: "The roots are x = p and x = q, where the curve meets the x-axis.",
    },
    {
      form: "y = a(x − h)² + k",
      name: "Completed square",
      gift: "The vertex is (h, k) — the lowest or highest point of the curve.",
    },
  ];

  const formColW = 176;
  rows.forEach((row, i) => {
    const ry = y + i * 34;
    doc.save().lineWidth(0.4).strokeColor(GREY.hair).moveTo(PAD.left, ry).lineTo(PAD.left + W, ry).stroke().restore();
    doc.font("bold").fontSize(8.6).fillColor(GREY.ink).text(row.name.toUpperCase(), PAD.left, ry + 10, {
      characterSpacing: 0.7,
      width: 112,
      lineBreak: false,
    });
    doc.font("math").fontSize(11.8).fillColor(GREY.ink).text(row.form, PAD.left + 116, ry + 8.5, { width: formColW, lineBreak: false });
    text(doc, row.gift, ry + 9, { x: PAD.left + 306, width: W - 314, size: 8.6, gap: 1.2 });
  });
  const tableBottom = y + rows.length * 34;
  doc.save().lineWidth(0.8).strokeColor(GREY.rule).rect(PAD.left, y, W, tableBottom - y).stroke().restore();
  y = tableBottom + 14;

  /* ---------------------------------------------------------------- *
   * 2. The parabola, annotated
   * ---------------------------------------------------------------- */
  y = section(doc, "Everything on this curve can be read off a form", y, { num: 2 });

  const figH = 172;
  const figTop = y;
  panel(doc, PAD.left, figTop, W, figH, { label: "y = x² − 2x − 3" });

  // a real mapping: x in [−3.2, 4.4], y in [−5.2, 6.6], both drawn to scale
  const xmin = -3.2;
  const xmax = 4.4;
  const ymin = -5.2;
  const ymax = 6.6;
  const plotL = PAD.left + 34;
  const plotR = PAD.left + W - 24;
  const plotT = figTop + 46;
  const plotB = figTop + figH - 34;
  const sx = (plotR - plotL) / (xmax - xmin);
  const sy = (plotB - plotT) / (ymax - ymin);

  const toPx = x => plotL + (x - xmin) * sx;
  const toPy = yy => plotB - (yy - ymin) * sy;

  // axes through the origin, with arrow heads
  axis(doc, plotL, toPy(0), plotR, toPy(0), { color: GREY.rule, head: false });
  axis(doc, toPx(0), plotB, toPx(0), plotT, { color: GREY.rule });

  [-3, -2, -1, 1, 2, 3, 4].forEach(v => {
    doc.save().lineWidth(0.4).strokeColor(GREY.hair).moveTo(toPx(v), toPy(0) - 2.5).lineTo(toPx(v), toPy(0) + 2.5).stroke().restore();
    doc.font("body").fontSize(6.4).fillColor(GREY.soft).text(String(v), toPx(v) - 8, toPy(0) + 5, { width: 16, align: "center", lineBreak: false });
  });
  [-4, -2, 2, 4, 6].forEach(v => {
    doc.font("body").fontSize(6.4).fillColor(GREY.soft).text(String(v), toPx(0) - 17, toPy(v) - 3, { width: 13, align: "right", lineBreak: false });
  });

  // the curve, clipped to the window
  doc.save().lineWidth(1.4).strokeColor(GREY.ink);
  let started = false;
  for (let t = -2.6; t <= 4.3; t += 0.02) {
    const yy = t * t - 2 * t - 3;
    // the arms leave the panel: lift the pen rather than break the path early
    if (yy > ymax) {
      started = false;
      continue;
    }
    const px = toPx(t);
    const py = toPy(yy);
    started ? doc.lineTo(px, py) : doc.moveTo(px, py);
    started = true;
  }
  doc.stroke();
  doc.restore();

  // vertex, with the axis of symmetry dashed down to it
  guide(doc, toPx(1), toPy(0.6), toPx(1), toPy(-4));
  node(doc, toPx(1), toPy(-4), { r: 2.4 });
  figLabel(doc, "vertex (1, −4)", toPx(1) + 52, toPy(-4) - 3, { align: "left", width: 100, size: 7.2 });
  pointer(doc, toPx(1) + 48, toPy(-4) - 1, toPx(1) + 6, toPy(-4) - 1);
  doc.font("italic").fontSize(6.6).fillColor(GREY.soft).text("axis x = 1", toPx(1) + 3, toPy(-1.2), { lineBreak: false });

  // roots and intercept
  [-1, 3].forEach(r => node(doc, toPx(r), toPy(0), { r: 2.2 }));
  figLabel(doc, "roots −1 and 3", toPx(2.3), toPy(0) + 9, { width: 96, size: 7.2 });
  node(doc, toPx(0), toPy(-3), { r: 2.2 });
  figLabel(doc, "y-intercept −3", toPx(0) - 26, toPy(-3) + 3, { align: "right", width: 90, size: 7.2 });

  // the three readings of the same curve, on one line above the frame
  doc.font("mathitalic").fontSize(9).fillColor(GREY.ink);
  doc.text("y = x² − 2x − 3", plotL, figTop + 24, { lineBreak: false, continued: true });
  doc.font("math").text("      =      ", { lineBreak: false, continued: true });
  doc.font("mathitalic").text("(x − 1)² − 4", { lineBreak: false, continued: true });
  doc.font("math").text("      =      ", { lineBreak: false, continued: true });
  doc.font("mathitalic").text("(x + 1)(x − 3)", { lineBreak: false });

  y = figTop + figH + 14;

  /* ---------------------------------------------------------------- *
   * 3. Discriminant
   * ---------------------------------------------------------------- */
  y = section(doc, "The discriminant says how many roots", y, { num: 3 });

  y = text(doc, "For y = ax² + bx + c, the value of  b² − 4ac  decides what the curve meets:", y, { size: 9, gap: 2 });
  y += 7;

  const discH = 66;
  const discTop = y;
  const dCol = (W - 2 * 10) / 3;
  const cases = [
    { cond: "b² − 4ac > 0", verdict: "two distinct roots", note: "the curve crosses the axis twice" },
    { cond: "b² − 4ac = 0", verdict: "one repeated root", note: "the curve touches the axis at the vertex" },
    { cond: "b² − 4ac < 0", verdict: "no real roots", note: "the curve never reaches the axis" },
  ];
  cases.forEach((c, i) => {
    const x = PAD.left + i * (dCol + 10);
    doc.save().lineWidth(0.8).strokeColor(GREY.rule).rect(x, discTop, dCol, discH).stroke().restore();
    doc.font("math").fontSize(11.4).fillColor(GREY.ink).text(c.cond, x + 10, discTop + 9, { width: dCol - 20, lineBreak: false });
    doc.font("bold").fontSize(8.6).fillColor(GREY.ink).text(c.verdict, x + 10, discTop + 26, { width: dCol - 20, lineBreak: false });
    text(doc, c.note, discTop + 39, { x: x + 10, width: dCol - 20, size: 7.6, color: GREY.soft, gap: 1.2 });
  });
  y = discTop + discH + 14;

  /* ---------------------------------------------------------------- *
   * 4. Completing the square
   * ---------------------------------------------------------------- */
  y = section(doc, "Completing the square, line by line", y, { num: 4 });

  const boxH = 78;
  const boxTop = y;
  doc.save().lineWidth(0.8).strokeColor(GREY.rule).rect(PAD.left, boxTop, W, boxH).stroke().restore();
  const steps = [
    "x² − 2x − 3",
    "= (x² − 2x + 1) − 1 − 3",
    "= (x − 1)² − 4",
  ];
  steps.forEach((s, i) => {
    doc.font("math").fontSize(12.4).fillColor(GREY.ink).text(s, PAD.left + 16, boxTop + 12 + i * 18, { lineBreak: false });
  });
  text(doc, "Half the x-coefficient, squared, is added inside the bracket and taken straight back outside. The bracket is the vertex's x, the leftover number is its y.", boxTop + 20, {
    x: PAD.left + 220,
    width: W - 240,
    size: 8.4,
    gap: 1.6,
  });
  y = boxTop + boxH + 12;

  if (y < FLOOR - 40) {
    y = text(doc, "The form asked for is an instruction: “by completing the square” earns the method marks for the completing, not for a factorisation that happens to reach the same numbers.", y, {
      size: 8.2,
      color: GREY.soft,
    });
  }

  /* ---------------------------------------------------------------- *
   * Closing line
   * ---------------------------------------------------------------- */
  const foot = Math.min(y + 12, FLOOR - 18);
  doc.save().lineWidth(0.5).strokeColor(GREY.hair).moveTo(PAD.left, foot).lineTo(PAD.left + W, foot).stroke().restore();
  doc
    .font("bold")
    .fontSize(7.4)
    .fillColor(GREY.soft)
    .text("ROOT IS WHERE y = 0", PAD.left, foot + 6, { characterSpacing: 0.7, lineBreak: false });
  doc
    .font("bold")
    .fontSize(7.4)
    .fillColor(GREY.soft)
    .text("VERTEX IS WHERE THE SQUARE IS ZERO", PAD.left, foot + 6, {
      width: W,
      align: "right",
      characterSpacing: 0.7,
      lineBreak: false,
    });
  doc
    .font("italic")
    .fontSize(6.8)
    .fillColor(GREY.soft)
    .text("IBMC study poster 2 of 3 · these notes are written for ibmc.pk and are not an IB publication", PAD.left, foot + 18, {
      width: W,
      lineBreak: false,
    });

  return finishPoster(doc, outPath);
}
