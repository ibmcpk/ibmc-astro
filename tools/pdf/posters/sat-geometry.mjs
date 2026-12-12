/**
 * Study poster 3 — SAT: the reference sheet, faithfully, and what it leaves to
 * memory.
 *
 * The first panel is the College Board's own reference sheet: eleven formulas,
 * their figures, and the three statements printed under them, set in the same
 * order and with the same wording. The figures are redrawn as line art here
 * rather than scanned, so the sheet prints hairline-sharp and the file stays
 * small — but nothing is added to it and nothing is left out.
 *
 * The second panel is the other half of the story: the geometry the sheet does
 * not carry. Those formulas are the ones revision time belongs to.
 */
import fs from "node:fs";
import {
  posterDoc,
  finishPoster,
  head,
  section,
  text,
  panel,
  node,
  figLabel,
  textWidth,
  PAD,
  W,
  FLOOR,
  GREY,
} from "./kit.mjs";
import {
  figCircle,
  figRectangle,
  figTriangle,
  figRightTriangle,
  fig306090,
  fig454590,
  figCuboid,
  figCylinder,
  figSphere,
  figCone,
  figPyramid,
} from "./sat-figures.mjs";

/** The sheet, cell by cell: the figure, the formula, and the label. */
const SHEET = [
  [
    { draw: figCircle, formula: "A = πr^{2}", second: "C = 2πr" },
    { draw: figRectangle, formula: "A = ℓw" },
    { draw: figTriangle, formula: "A = ½bh" },
    { draw: figRightTriangle, formula: "c^{2} = a^{2} + b^{2}" },
    { draw: fig306090, draw2: fig454590, label: "Special Right Triangles" },
  ],
  [
    { draw: figCuboid, formula: "V = ℓwh" },
    { draw: figCylinder, formula: "V = πr^{2}h" },
    { draw: figSphere, formula: "V = [frac 4 / 3]πr^{3}" },
    { draw: figCone, formula: "V = [frac 1 / 3]πr^{2}h" },
    { draw: figPyramid, formula: "V = [frac 1 / 3]ℓwh" },
  ],
];

/** The three statements under the figures, word for word. */
const NOTES_SHEET = [
  "The number of degrees of arc in a circle is 360.",
  "The number of radians of arc in a circle is 2π.",
  "The sum of the measures in degrees of the angles of a triangle is 180.",
];

export function buildPosterSatGeometry(outPath) {
  const doc = posterDoc({
    title: "SAT Math — The Reference Sheet, and What It Leaves Out",
    subject: "The SAT reference sheet as College Board prints it, and the geometry it does not supply",
    keywords: "SAT math, reference sheet, geometry formulas, circle theorems, poster",
    quotes: ["Measure twice; the ruler is innocent.", "A right angle is a promise, not a picture."],
    outputPath: outPath,
  });
  doc.pipe(fs.createWriteStream(outPath));
  doc.page.margins.bottom = 0;

  let y = head(doc, {
    series: "IBMC · SAT Math · Study poster 3",
    index: 3,
    total: 3,
    title: "The sheet, and what it leaves out",
    lead: "Everything on the reference sheet can be looked up. What is not on it is expected knowledge — and that is where the revision hours belong.",
  });

  /* ---------------------------------------------------------------- *
   * 1. The reference sheet itself
   * ---------------------------------------------------------------- */
  y = section(doc, "What the reference sheet gives you", y, { num: 1 });

  // the sheet, drawn as the sheet prints it: two rows of five cells, the
  // formulas beneath their figures, the three statements ruled off underneath
  // the fifth column is wider on the sheet, because it holds two triangles
  const weights = [1, 1, 1, 1, 1.72];
  const unit = (W - 16) / weights.reduce((a, b) => a + b, 0);
  const figH = 58;
  const labelGap = 14;
  const sheetH = 22 + figH + labelGap + 10 + figH + labelGap + 10 + 44;
  const sheetTop = y;
  doc.save().lineWidth(0.9).strokeColor(GREY.rule).rect(PAD.left, sheetTop, W, sheetH).stroke().restore();
  doc.save().rect(PAD.left, sheetTop, 62, 13).fill(GREY.ink).restore();
  doc
    .font("bold")
    .fontSize(7)
    .fillColor("#ffffff")
    .text("REFERENCE", PAD.left + 8, sheetTop + 4, { characterSpacing: 1.2, lineBreak: false });

  const rowTops = [sheetTop + 20, sheetTop + 20 + figH + labelGap + 12];
  SHEET.forEach((row, ri) => {
    const top = rowTops[ri];
    let cx0 = PAD.left + 8;
    row.forEach((cell, ci) => {
      const cw = unit * weights[ci];
      if (cell.draw2) {
        // two triangles sharing one cell, each in half of it
        cell.draw(doc, cx0, top, cw * 0.5 - 8, figH);
        cell.draw2(doc, cx0 + cw * 0.5, top, cw * 0.5 - 6, figH);
      } else {
        cell.draw(doc, cx0, top, cw - 6, figH);
      }
      if (cell.label) {
        // a caption in words rather than a formula
        doc
          .font("body")
          .fontSize(7)
          .fillColor(GREY.ink)
          .text(cell.label, cx0, top + figH + 7, { width: cw - 6, align: "center", lineBreak: false });
      } else {
        mathLabel(doc, cell.formula, cx0 + cw / 2 - 3, top + figH + 6, cell.formula.length > 16 ? 6.6 : 8.4);
      }
      if (cell.second) mathLabel(doc, cell.second, cx0 + cw / 2 - 3, top + figH + 18, 8.4);
      cx0 += cw;
    });
  });

  // the three statements, exactly as printed
  const noteTop = rowTops[1] + figH + 26;
  doc.save().lineWidth(0.4).strokeColor(GREY.hair).moveTo(PAD.left + 10, noteTop - 5).lineTo(PAD.left + W - 10, noteTop - 5).stroke().restore();
  let ny = noteTop;
  NOTES_SHEET.forEach(n => {
    text(doc, n, ny, { x: PAD.left + 10, width: W - 20, size: 7, color: GREY.body, gap: 0.2 });
    ny += 9.4;
  });

  y = sheetTop + sheetH + 7;
  y = text(
    doc,
    "The sheet as it appears when a math module starts: eleven formulas, their figures, and three statements. Redrawn here to the same arrangement and wording.",
    y,
    { size: 8, color: GREY.soft }
  );
  y += 10;

  /* ---------------------------------------------------------------- *
   * 2. What it leaves out
   * ---------------------------------------------------------------- */
  y = section(doc, "What it leaves to memory", y, { num: 2 });

  const colGap = 14;
  const colW = (W - colGap) / 2;
  const leftRows = [
    ["Circle, centre (h, k)", "(x − h)^{2} + (y − k)^{2} = r^{2}"],
    ["Slope", "m = (y_{2}−y_{1}) / (x_{2}−x_{1})"],
    ["Distance", "d = √((x_{2}−x_{1})^{2} + (y_{2}−y_{1})^{2})"],
    ["Midpoint", "((x_{1} + x_{2})/2, (y_{1} + y_{2})/2)"],
    ["Arc length", "s = rθ  (θ in radians)"],
    ["Sector area", "A = ½r^{2}θ"],
  ];
  const rightRows = [
    ["Angle at the centre", "twice the angle at the circumference"],
    ["Same segment", "angles standing on one arc are equal"],
    ["Semicircle", "the angle in it is 90°"],
    ["Tangent and radius", "they meet at right angles"],
    ["Similar figures", "areas as the square of the ratio"],
    ["Right triangle", "SOH CAH TOA, and the cosine rule"],
  ];

  const omitH = 138;
  const omitTop = y;
  [
    { title: "FORMULAS NOT PRINTED", rows: leftRows },
    { title: "FACTS NOT PRINTED", rows: rightRows },
  ].forEach((colData, i) => {
    const x = PAD.left + i * (colW + colGap);
    panel(doc, x, omitTop, colW, omitH, { label: colData.title });
    const rowH = (omitH - 22) / colData.rows.length;
    colData.rows.forEach(([label, value], r) => {
      const ry = omitTop + 19 + r * rowH;
      doc.save().lineWidth(0.35).strokeColor(GREY.hair).moveTo(x + 9, ry).lineTo(x + colW - 9, ry).stroke().restore();
      doc.font("body").fontSize(7).fillColor(GREY.body).text(label, x + 9, ry + 3.4, { width: colW * 0.42, lineBreak: false });
      const vs = value.length > 26 ? 6.2 : 7.2;
      doc
        .font("math")
        .fontSize(vs)
        .fillColor(GREY.ink)
        .text(cleanInline(value), x + 9 + colW * 0.43, ry + 3.4, { width: colW * 0.57 - 14, align: "right", lineBreak: false });
    });
  });

  y = omitTop + omitH + 7;
  y = text(doc, "The left column is memorising to do; the right column is understanding to do. Neither is on the sheet, and a question may ask for either without a reminder.", y, {
    size: 8.2,
    color: GREY.soft,
  });
  y += 10;

  /* ---------------------------------------------------------------- *
   * 3. Three that cost marks — small strip
   * ---------------------------------------------------------------- */
  if (y < FLOOR - 30) {
    const stripH = Math.min(42, FLOOR - y - 18);
    doc.save().lineWidth(0.7).strokeColor(GREY.rule).rect(PAD.left, y, W, stripH).stroke().restore();
    doc.font("bold").fontSize(7.2).fillColor(GREY.soft).text("THREE THAT COST MARKS", PAD.left + 10, y + 7, { characterSpacing: 0.8, lineBreak: false });
    const cells = [
      "Diameter 10 means r = 5, so A = 25π, not 100π.",
      "Arc and sector need θ in radians: 60° is π/3.",
      "Areas scale as the square of the ratio, volumes as the cube.",
    ];
    const cw = (W - 20) / 3;
    cells.forEach((c, i) => {
      text(doc, c, y + 18, { x: PAD.left + 10 + i * cw, width: cw - 8, size: 7.2, color: GREY.body, gap: 0.6 });
    });
    y += stripH + 6;
  }

  /* ---------------------------------------------------------------- *
   * Closing line
   * ---------------------------------------------------------------- */
  y = Math.max(y, FLOOR - 30);
  doc.save().lineWidth(0.5).strokeColor(GREY.hair).moveTo(PAD.left, y).lineTo(PAD.left + W, y).stroke().restore();
  doc
    .font("bold")
    .fontSize(7.4)
    .fillColor(GREY.soft)
    .text("IF IT IS ON THE SHEET, LOOK IT UP — IF IT IS NOT, KNOW IT", PAD.left, y + 6, { width: W, characterSpacing: 0.7, lineBreak: false });
  doc
    .font("italic")
    .fontSize(6.8)
    .fillColor(GREY.soft)
    .text(
      "IBMC study poster 3 of 3 · the reference sheet is reproduced in redrawn form for study; it remains College Board's, and this sheet is not a College Board publication",
      PAD.left,
      y + 18,
      { width: W, lineBreak: false }
    );

  return finishPoster(doc, outPath);
}

/** Draw a formula from the poster's inline syntax, flipping face where needed. */
function mathLabel(doc, src, cx, y, size) {
  const label = cleanInline(src);
  doc.font("math").fontSize(size).fillColor(GREY.ink);
  const w = doc.widthOfString(label);
  doc.text(label, cx - w / 2, y, { lineBreak: false });
}

/** Turn `x^{2}` and `[frac a / b]` into the characters a single face can set. */
function cleanInline(src) {
  return src
    .replace(/\[frac (\d+) \/ (\d+)\]/g, (_, a, b) => `${a}/${b}`)
    .replace(/\^\{2\}/g, "²")
    .replace(/\^\{3\}/g, "³")
    .replace(/_\{(\d+)\}/g, "$1");
}
