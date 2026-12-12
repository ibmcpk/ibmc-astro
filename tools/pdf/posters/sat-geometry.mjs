/**
 * Study poster 3 — SAT: the geometry the test hands you, and the geometry it
 * makes you remember.
 *
 * The reference sheet the digital SAT provides carries area and volume
 * formulas, the special right triangles and the 30-60-90 ratios; it does not
 * carry the circle equations, the slope and distance formulas, or any circle
 * theorem. That split is the whole point of the poster, so it is drawn as two
 * columns rather than described.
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
  node,
  figLabel,
  PAD,
  W,
  FLOOR,
  GREY,
} from "./kit.mjs";

export function buildPosterSatGeometry(outPath) {
  const doc = posterDoc({
    title: "SAT Math — Geometry You Are Given, Geometry You Must Know",
    subject: "What the digital SAT reference sheet supplies, what it does not, and the circle facts to carry",
    keywords: "SAT math, geometry formulas, reference sheet, circle theorems, poster",
    quotes: ["Measure twice; the ruler is innocent.", "A right angle is a promise, not a picture."],
    outputPath: outPath,
  });
  doc.pipe(fs.createWriteStream(outPath));
  doc.page.margins.bottom = 0;

  let y = head(doc, {
    series: "IBMC · SAT Math · Study poster 3",
    index: 3,
    total: 3,
    title: "Given, or known?",
    lead: "The reference sheet prints some formulas and withholds others. Knowing which is which decides how much of the test you spend re-deriving.",
  });

  /* ---------------------------------------------------------------- *
   * 1. Two columns
   * ---------------------------------------------------------------- */
  y = section(doc, "The split", y, { num: 1 });

  const colGap = 14;
  const colW = (W - colGap) / 2;
  const splitH = 208;
  const top = y;

  const side = [
    {
      title: "ON THE REFERENCE SHEET",
      sub: "Supplied at the start of both modules",
      rows: [
        ["Area of a circle", "A = πr²"],
        ["Circumference", "C = 2πr"],
        ["Rectangle", "A = lw"],
        ["Triangle", "A = ½bh"],
        ["Pythagoras", "a² + b² = c²"],
        ["Special right triangles", "45-45-90  ·  30-60-90"],
        ["Cylinder", "V = πr²h"],
        ["Sphere", "V = 4/3 πr³"],
      ],
    },
    {
      title: "NOT ON THE SHEET",
      sub: "Expected knowledge, so it is fair game",
      rows: [
        ["Circle, centre (h, k)", "(x − h)² + (y − k)² = r²"],
        ["Slope", "m = (y₂ − y₁) / (x₂ − x₁)"],
        ["Distance", "d = √((x₂ − x₁)² + (y₂ − y₁)²)"],
        ["Midpoint", "((x₁ + x₂)/2, (y₁ + y₂)/2)"],
        ["Arc length", "s = rθ  (θ in radians)"],
        ["Sector area", "A = ½r²θ"],
        ["Inscribed angle", "half the central angle"],
        ["Similar figures", "areas as the square of the ratio"],
      ],
    },
  ];

  side.forEach((panelData, i) => {
    const x = PAD.left + i * (colW + colGap);
    panel(doc, x, top, colW, splitH, { label: panelData.title });
    doc.font("italic").fontSize(7.4).fillColor(GREY.soft).text(panelData.sub, x + 9, top + 22, { width: colW - 18, lineBreak: false });

    const rowH = (splitH - 44) / panelData.rows.length;
    panelData.rows.forEach(([label, formulaText], r) => {
      const ry = top + 36 + r * rowH;
      doc.save().lineWidth(0.35).strokeColor(GREY.hair).moveTo(x + 9, ry).lineTo(x + colW - 9, ry).stroke().restore();
      doc
        .font("body")
        .fontSize(7.8)
        .fillColor(GREY.body)
        .text(label, x + 9, ry + rowH / 2 - 4.6, { width: colW * 0.47, lineBreak: false });
      // the right-hand column holds equations, some of them long: set them smaller
      const fsize = i === 0 ? 8.8 : 7.6;
      doc
        .font("math")
        .fontSize(fsize)
        .fillColor(GREY.ink)
        .text(formulaText, x + 9 + colW * 0.47, ry + rowH / 2 - fsize * 0.55, { width: colW * 0.53 - 18, align: "right", lineBreak: false });
    });
  });

  y = top + splitH + 6;
  y = text(doc, "Anything in the right-hand column can be asked without a reminder. Anything in the left can be looked up — so time spent memorising it is time not spent on the harder half.", y, {
    size: 8.4,
    color: GREY.soft,
  });
  y += 12;

  /* ---------------------------------------------------------------- *
   * 2. Circle facts, with the figure
   * ---------------------------------------------------------------- */
  y = section(doc, "The circle facts worth carrying", y, { num: 2 });

  const cardH = 64;
  const figH = Math.max(132, Math.min(180, FLOOR - y - cardH - 62));
  const figTop = y;
  panel(doc, PAD.left, figTop, W, figH, { label: "Two angles on one chord" });

  const cx = PAD.left + 108;
  const cy = figTop + figH / 2 + 4;
  const R = Math.min(58, figH / 2 - 30);

  doc.save().lineWidth(1).strokeColor(GREY.ink).circle(cx, cy, R).stroke().restore();

  // chord AB, and the angles it subtends at the centre and on the far arc
  const A = [cx + R * Math.cos((200 * Math.PI) / 180), cy + R * Math.sin((200 * Math.PI) / 180) * -1];
  const B = [cx + R * Math.cos((-20 * Math.PI) / 180), cy + R * Math.sin((-20 * Math.PI) / 180) * -1];
  const C = [cx + R * Math.cos((-100 * Math.PI) / 180), cy + R * Math.sin((-100 * Math.PI) / 180) * -1];

  doc.save().lineWidth(1).strokeColor(GREY.ink);
  doc.moveTo(A[0], A[1]).lineTo(B[0], B[1]).stroke();
  doc.moveTo(A[0], A[1]).lineTo(C[0], C[1]).stroke();
  doc.moveTo(B[0], B[1]).lineTo(C[0], C[1]).stroke();
  doc.lineWidth(0.8).strokeColor(GREY.rule);
  doc.moveTo(cx, cy).lineTo(A[0], A[1]).stroke();
  doc.moveTo(cx, cy).lineTo(B[0], B[1]).stroke();
  doc.restore();

  node(doc, cx, cy, { r: 1.9 });
  node(doc, A[0], A[1], { r: 1.9 });
  node(doc, B[0], B[1], { r: 1.9 });
  node(doc, C[0], C[1], { r: 1.9 });

  figLabel(doc, "A", A[0] - 12, A[1] - 2, { size: 7.6, width: 14 });
  figLabel(doc, "B", B[0] + 9, B[1] - 2, { size: 7.6, width: 14 });
  figLabel(doc, "C", C[0], C[1] + 8, { size: 7.6, width: 14 });
  figLabel(doc, "O", cx + 8, cy + 2, { size: 7.6, width: 14 });
  // the two angles the chord subtends, labelled inside the circle
  doc.font("mathitalic").fontSize(8.4).fillColor(GREY.ink);
  doc.text("2θ", cx + 5, cy - 15, { width: 22, align: "center", lineBreak: false });
  doc.text("θ", C[0] + 13, C[1] + 4, { width: 12, align: "center", lineBreak: false });

  const facts = [
    "The angle at the centre is twice the angle at the circumference standing on the same arc — here 2θ against θ.",
    "Angles in the same segment are equal: slide C along that arc and θ does not change.",
    "A tangent meets the radius at right angles, and the angle in a semicircle is 90°.",
    "An inscribed quadrilateral has opposite angles that add to 180°.",
  ];
  let fy = figTop + 26;
  facts.forEach(f => {
    fy = text(doc, f, fy, { x: PAD.left + 226, width: W - 242, size: 8, gap: 2 }) + 5;
  });

  y = figTop + figH + 8;

  /* ---------------------------------------------------------------- *
   * 3. Three that cost marks
   * ---------------------------------------------------------------- */
  {
    y = section(doc, "Three that cost marks", y, { num: 3 });
    const cw = (W - 2 * 10) / 3;
    const cards = [
      ["Radius, not diameter", "A circle of diameter 10 has r = 5; A = 25π, not 100π."],
      ["Degrees or radians", "Arc and sector formulas want θ in radians. 60° is π/3."],
      ["Scale factor squared", "Double the sides and the area is four times, the volume eight."],
    ];
    cards.forEach(([title, body], i) => {
      const x = PAD.left + i * (cw + 10);
      doc.save().lineWidth(0.8).strokeColor(GREY.rule).rect(x, y, cw, cardH).stroke().restore();
      doc.font("bold").fontSize(8.8).fillColor(GREY.ink).text(title, x + 10, y + 9, { width: cw - 20, lineBreak: false });
      text(doc, body, y + 25, { x: x + 10, width: cw - 20, size: 7.8, color: GREY.body, gap: 1.4 });
    });
  }

  /* ---------------------------------------------------------------- *
   * Closing line
   * ---------------------------------------------------------------- */
  y = Math.max(y, FLOOR - 30);
  {
    doc.save().lineWidth(0.5).strokeColor(GREY.hair).moveTo(PAD.left, y).lineTo(PAD.left + W, y).stroke().restore();
    doc
      .font("bold")
      .fontSize(7.4)
      .fillColor(GREY.soft)
      .text("CHECK THE DIAGRAM IS NOT TO SCALE", PAD.left, y + 6, { width: W, characterSpacing: 0.7, lineBreak: false });
    doc
      .font("italic")
      .fontSize(6.8)
      .fillColor(GREY.soft)
      .text("IBMC study poster 3 of 3 · these notes are written for ibmc.pk and are not an IB or College Board publication", PAD.left, y + 18, {
        width: W,
        lineBreak: false,
      });
  }

  return finishPoster(doc, outPath);
}
