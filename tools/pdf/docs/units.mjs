/**
 * MYP units of measurement (guide pp. 28, 54–55).
 */
import fs from "node:fs";
import { createDoc, finish, table, MARGIN, CONTENT_W, COLOR } from "../lib.mjs";
import { titleBlock, heading, para, note, sourceNote } from "../layout.mjs";
import { PREFIXES, QUOTES } from "../content.mjs";

const DERIVED = [
  ["mol dm^{−3}", "concentration"],
  ["J g^{−1} °C^{−1}", "specific heat capacity"],
  ["kJ mol^{−1}", "energy per mole"],
  ["g dm^{−3}", "concentration in grams"],
  ["m s^{−1}", "speed"],
  ["m s^{−2}", "acceleration"],
];

const HALF = (CONTENT_W - 20) / 2;

/** Two-column statement list, laid out by hand for tight control. */
function twoColList(doc, items, y, { size = 8.2, colW = HALF, gutter = 20 } = {}) {
  const split = Math.ceil(items.length / 2);
  const columns = [items.slice(0, split), items.slice(split)];
  let lowest = y;
  columns.forEach((column, ci) => {
    const x = MARGIN.left + ci * (colW + gutter);
    let cy = y;
    for (const item of column) {
      doc.font("bold").fontSize(size).fillColor(COLOR.accent).text("•", x, cy, { width: 10, lineBreak: false });
      doc.font("body").fontSize(size).fillColor(COLOR.text).text(item, x + 10, cy, { width: colW - 10, lineGap: 1.6 });
      cy = doc.y + 4;
    }
    lowest = Math.max(lowest, cy);
  });
  return lowest;
}

export function buildUnits(outPath) {
  const doc = createDoc({
    title: "MYP Units of Measurement",
    subject: "SI units, metric multipliers and derived units for MYP sciences",
    keywords: "MYP science units, SI units, metric prefixes, derived units, significant figures",
    quotes: QUOTES.units,
  });
  doc.pipe(fs.createWriteStream(outPath));

  let y = titleBlock(doc, {
    kicker: "IBMC · MYP Sciences",
    title: "Units of Measurement in MYP Science",
    lead: "The units, prefixes and conventions the IB expects in every MYP science answer — and the ones it provides in the examination.",
    meta: "For MYP years 1–5 · print A4 · two sides",
  });

  y = note(
    doc,
    "Why this matters",
    "In the sciences, numerical values relate to physical quantities and must carry units. An answer with the right number and the wrong or missing unit is not a complete answer — and the IB states that units for measurement and calculation refer to SI units wherever possible.",
    y
  );

  /* ---- 1. metric multipliers ---- */
  y = heading(doc, "1 · Metric multipliers", y);
  y = para(
    doc,
    "These prefixes are provided in the on-screen examination for all sciences subjects. A prefix multiplies the unit that follows it: 1 km = 1000 m, 1 mA = 0.001 A, 1 MHz = 1 000 000 Hz.",
    y,
    { size: 8.4, gap: 7 }
  );

  y = table(doc, {
    y,
    cols: [{ w: 150 }, { w: 120 }, { w: 120 }],
    header: ["Prefix", "Abbreviation", "Value"],
    rows: PREFIXES.map(([name, abbr, val]) => [name, abbr, { math: val }]),
    size: 7.9,
    padY: 2.6,
  });
  y += 12;

  /* ---- 2. units to use ---- */
  y = heading(doc, "2 · Units used for measurement and calculation", y);
  y = para(
    doc,
    "SI units are used wherever possible, with four stated exceptions. The IB also expects familiarity with the derived units that appear in calculations.",
    y,
    { size: 8.4, gap: 6 }
  );

  const leftW = 232;
  const rows2 = [
    ["Mass", "kg", "may also be given in g, particularly in laboratory conditions; the tonne (t) = 1000 kg is used for larger masses"],
    ["Volume", "dm³", "also dm³ and cm³, particularly in laboratory conditions"],
    ["Temperature", "°C", "degrees Celsius"],
    ["Pressure", "Pa", "pascal"],
  ];
  y = table(doc, {
    y,
    cols: [{ w: 70 }, { w: 46 }, { w: CONTENT_W - 116 }],
    header: ["Quantity", "SI unit", "Notes from the guide"],
    rows: rows2,
    size: 7.9,
    padY: 3,
  });
  y += 10;

  doc.font("bold").fontSize(8).fillColor(COLOR.text).text("Derived units to recognise", MARGIN.left, y);
  y = doc.y + 5;
  y = table(doc, {
    y,
    cols: [{ w: 118 }, { w: CONTENT_W - 118 }],
    header: ["Unit", "Quantity"],
    rows: DERIVED.map(([u, q]) => [{ unit: u }, q]),
    size: 7.9,
    padY: 2.6,
  });
  y += 12;

  /* ---- 3. mathematical requirements ---- */
  doc.addPage();
  y = MARGIN.top;
  y = heading(doc, "3 · Mathematical requirements", y);
  y = para(
    doc,
    "By the end of the MYP science courses, students should be able to do the following without support. They are the arithmetic skills the examination assumes, not skills it teaches.",
    y,
    { size: 8.4, gap: 7 }
  );

  y = twoColList(
    doc,
    [
      "Perform the basic arithmetic functions: addition, subtraction, multiplication and division.",
      "Use calculations involving means, decimals, fractions, percentages, ratios, approximations and reciprocals.",
      "Express numbers in standard form (scientific notation): a number between 1 and 10 multiplied by a power of ten.",
      "Use direct and inverse proportion.",
      "Solve simple algebraic equations.",
      "Solve linear simultaneous equations.",
      "Plot graphs with suitable scales and axes, including two variables that show linear and non-linear relationships.",
      "Interpret graphs, including the significance of gradients, changes in gradients, intercepts and areas.",
      "Draw lines (either curves or linear) of best fit on a scatter plot graph.",
      "Interpret data presented in various forms (for example, bar charts, histograms and pie charts).",
      "Represent the arithmetic mean using x-bar notation.",
    ],
    y
  );
  y += 8;

  /* ---- 4. notation rules ---- */
  y = heading(doc, "4 · Notation and rounding rules", y);
  y = para(
    doc,
    "MYP eAssessment uses the notation standards the IB adopts from ISO 80000. These four rules decide marks on almost every calculation question.",
    y,
    { size: 8.4, gap: 6 }
  );

  y = table(doc, {
    y,
    cols: [{ w: 122 }, { w: CONTENT_W - 122 }],
    header: ["Rule", "What it means in practice"],
    rows: [
      [{ text: "Standard form", bold: true }, "Write a number between 1 and 10 multiplied by a power of ten, where the first number is at least 1 and less than 10. Never calculator notation such as 3.2E5."],
      [{ text: "Significant figures", bold: true }, "Unless the question says otherwise, give the final answer to three significant figures."],
      [{ text: "Estimation", bold: true }, "Estimate by rounding. Answers obtained by truncation are not rewarded."],
      [{ text: "Subscripts", bold: true }, "Correct subscripts and superscripts are expected everywhere. A formula with missing subscripts is incorrect."],
    ],
    size: 7.9,
    padY: 3,
  });
  y += 10;

  y = note(
    doc,
    "Common losses of marks",
    "Writing 4.5 dm³ as 4.5 dm3 · leaving the unit off a final answer · giving a value to five decimal places when three significant figures were asked for · using E notation from a calculator · writing H2O instead of H₂O.",
    y
  );

  sourceNote(doc, y, { pages: "pp. 28, 54–55" });
  return finish(doc, outPath);
}
