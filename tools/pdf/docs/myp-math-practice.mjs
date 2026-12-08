/**
 * One MYP standard mathematics practice paper: the questions, with working
 * space under every part, then the marking scheme at the end.
 *
 * The paper is laid out like an examination paper rather than a worksheet: a
 * numbered question with a context, lettered parts each carrying its marks in
 * the right margin, and ruled space under the parts to write in. The marking
 * scheme starts on a fresh page and prints the working for every part, because
 * a scheme that gives only answers teaches nothing.
 *
 * Inline maths in the text (set in Libertinus Serif, which has the glyphs PT
 * Sans lacks):
 *
 *     x^2   10^-4   cm^{3}   x_1   [frac a / b]   [sqrt 17.01]
 *
 * Everything else — π, θ, °, ×, ÷, −, ≤, √ — is written as the character and
 * drawn in whichever face has it.
 */
import fs from "node:fs";
import {
  createDoc,
  finish,
  stampFooter,
  titleBox,
  MARGIN,
  CONTENT_W,
  CONTENT_BOTTOM,
  COLOR,
  table,
  para,
  note,
} from "../lib.mjs";

/* ------------------------------------------------------------------ *
 * No automatic page breaks
 *
 * PDFKit adds a page of its own whenever a draw falls below the bottom margin,
 * which quietly moves the rest of a hand-placed layout onto a new page. Every
 * draw in this document is placed by hand, so the bottom margin is lifted while
 * drawing and the document adds its own pages where it means to.
 * ------------------------------------------------------------------ */

function safePage(doc) {
  doc.page.margins.bottom = 0;
  return doc;
}

/* ------------------------------------------------------------------ *
 * Inline maths in prose
 * ------------------------------------------------------------------ */

const MATH_CHARS = /[πθαβγδελμσϕωΔΣ√°×÷±≤≥≈≠∞−→]/;

/** Split a string into drawing units: words, spaces, scripts, fractions. */
function units(text) {
  // a word stops at a space, a bracket, or a script marker, so a fraction that
  // follows a symbol with no space (×[frac 1 / 2]) is still its own unit
  const re = /(\[m [^\]]+\]|\[frac [^\]]+\]|\[sqrt [^\]]+\]|\^\{[^}]*\}|\^[A-Za-z0-9+\-−]+|_\{[^}]*\}|_[A-Za-z0-9+\-]+|\s+|[^\s^_[\]]+|\[|[\s\S])/g;
  return text.match(re) ?? [];
}

/** One unit, as { text, kind } where kind is 'word' | 'space' | 'sup' | 'sub' | 'frac' | 'sqrt'. */
function classifyUnit(unit) {
  if (/^\s+$/.test(unit)) return { kind: "space", text: " " };
  if (unit.startsWith("[m ")) return { kind: "expr", text: unit.slice(3, -1) };
  if (unit.startsWith("[frac ")) {
    const inner = unit.slice(6, -1);
    const [num, den] = inner.split("/").map(s => s.trim());
    return { kind: "frac", num, den };
  }
  if (unit.startsWith("[sqrt ")) return { kind: "sqrt", text: unit.slice(6, -1) };
  if (unit.startsWith("^{")) return { kind: "sup", text: unit.slice(2, -1) };
  if (unit.startsWith("^")) return { kind: "sup", text: unit.slice(1) };
  if (unit.startsWith("_{")) return { kind: "sub", text: unit.slice(2, -1) };
  if (unit.startsWith("_")) return { kind: "sub", text: unit.slice(1) };
  return { kind: "word", text: unit };
}

const SCRIPT = 0.68;
const FRAC = 1;

/** Prose with one of these sits taller than a plain line. */
const TALL = /\[sqrt |\^\{|\^[A-Za-z0-9]|_\{|_[A-Za-z0-9]/;

/** Font for a run: PT Sans, or Libertinus for maths characters. */
function faceFor(doc, text) {
  return MATH_CHARS.test(text) ? "math" : "body";
}

/** Width of a run of units, so a fraction's parts can hold scripts too. */
function runWidth(doc, text, size) {
  return units(text)
    .map(classifyUnit)
    .reduce((w, u) => w + (u.kind === "space" ? size * 0.28 : unitWidth(doc, u, size)), 0);
}

/** Width of an expression: letters italic, everything else upright. */
function exprWidth(doc, text, size) {
  return [...text].reduce((w, ch) => {
    doc.font(/[A-Za-z]/.test(ch) ? "mathitalic" : "math").fontSize(size);
    return w + doc.widthOfString(ch);
  }, 0);
}

function drawExpr(doc, text, x, y, size, color) {
  let cx = x;
  for (const ch of text) {
    const face = /[A-Za-z]/.test(ch) ? "mathitalic" : "math";
    doc.font(face).fontSize(size).fillColor(color).text(ch, cx, y, { lineBreak: false });
    cx += doc.widthOfString(ch);
  }
  return cx - x;
}

function unitWidth(doc, u, size) {
  if (u.kind === "expr") return exprWidth(doc, u.text, size) + size * 0.06;
  if (u.kind === "frac") {
    // inline fractions are set as a/b, the way an examination paper sets them
    doc.font("math").fontSize(size * FRAC);
    return runWidth(doc, u.num, size * FRAC) + doc.widthOfString("/") + runWidth(doc, u.den, size * FRAC);
  }
  if (u.kind === "sqrt") {
    doc.font("math").fontSize(size);
    return doc.widthOfString(u.text) + size * 0.8;
  }
  const s = u.kind === "sup" || u.kind === "sub" ? size * SCRIPT : size;
  doc.font(faceFor(doc, u.text)).fontSize(s);
  return doc.widthOfString(u.text);
}

/** Draw a run of units left to right at a baseline; returns the width. */
function drawRun(doc, text, x, y, size, color) {
  let cx = x;
  for (const u of units(text).map(classifyUnit)) {
    if (u.kind === "space") {
      cx += size * 0.28;
      continue;
    }
    cx += drawUnit(doc, u, cx, y, size, color);
  }
  return cx - x;
}

/** Draw one unit with its left edge at x and its baseline at y. */
function drawUnit(doc, u, x, y, size, color) {
  if (u.kind === "expr") return drawExpr(doc, u.text, x, y, size, color) + size * 0.06;
  if (u.kind === "frac") {
    const s = size * FRAC;
    let cx = x;
    cx += drawRun(doc, u.num, cx, y, s, color);
    doc.font("math").fontSize(s).fillColor(color).text("/", cx, y, { lineBreak: false });
    cx += doc.widthOfString("/");
    cx += drawRun(doc, u.den, cx, y, s, color);
    return cx - x;
  }
  if (u.kind === "sqrt") {
    const w = doc.font("math").fontSize(size).widthOfString(u.text);
    doc.save().lineWidth(0.55).strokeColor(color);
    doc
      .moveTo(x + 0.5, y - size * 0.22)
      .lineTo(x + size * 0.2, y + size * 0.1)
      .lineTo(x + size * 0.42, y - size * 0.72)
      .stroke();
    doc.moveTo(x + size * 0.42, y - size * 0.72).lineTo(x + size * 0.42 + w + 1.5, y - size * 0.72).stroke();
    doc.restore();
    doc.font("math").fontSize(size).fillColor(color).text(u.text, x + size * 0.48, y, { lineBreak: false });
    return w + size * 0.8;
  }
  if (u.kind === "sup" || u.kind === "sub") {
    const s = size * SCRIPT;
    const dy = u.kind === "sup" ? -size * 0.33 : size * 0.16;
    doc.font(faceFor(doc, u.text)).fontSize(s).fillColor(color).text(u.text, x, y + dy, { lineBreak: false });
    return doc.font(faceFor(doc, u.text)).fontSize(s).widthOfString(u.text);
  }
  doc.font(faceFor(doc, u.text)).fontSize(size).fillColor(color).text(u.text, x, y, { lineBreak: false });
  return doc.widthOfString(u.text);
}

/**
 * Draw wrapped prose containing inline maths.
 * Returns the y below the last line.
 */
export function richText(doc, text, y, { x = MARGIN.left, width = CONTENT_W, size = 8.9, lineGap = 3.4, color = COLOR.text, indent = 0 } = {}) {
  const startX = x + indent;
  const right = x + width;
  let cx = startX;
  let baseline = y + size * 0.8;

  const wrap = () => {
    cx = startX;
    baseline += size + lineGap + tall;
  };

  const tall = TALL.test(text) ? size * 0.6 : 0;
  const savedBottom = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;
  const list = units(text).map(classifyUnit);
  for (let i = 0; i < list.length; i++) {
    const u = list[i];
    if (u.kind === "space") {
      // do not start a line with a space, and do not end one either
      doc.font("body").fontSize(size);
      const w = doc.widthOfString(" ");
      if (cx + w <= right) cx += w;
      continue;
    }
    const w = unitWidth(doc, u, size);
    if (cx + w > right && cx > startX) wrap();
    cx += drawUnit(doc, u, cx, baseline, size, color);
  }
  doc.page.margins.bottom = savedBottom;
  doc.font("body").fontSize(size);
  return baseline - size * 0.8 + size + lineGap + tall;
}

/** The height richText would take, without drawing. */
export function richHeight(doc, text, { width = CONTENT_W, size = 8.9, lineGap = 3.4, indent = 0 } = {}) {
  const tall = TALL.test(text) ? size * 0.6 : 0;
  const startX = indent;
  const right = width;
  let cx = startX;
  let lines = 1;
  for (const u of units(text).map(classifyUnit)) {
    if (u.kind === "space") {
      doc.font("body").fontSize(size);
      const w = doc.widthOfString(" ");
      if (cx + w <= right) cx += w;
      continue;
    }
    const w = unitWidth(doc, u, size);
    if (cx + w > right && cx > startX) {
      lines++;
      cx = startX;
    }
    cx += w;
  }
  return lines * (size + lineGap + tall);
}

/**
 * An answer box, sized to the marks it carries: a bordered panel the width of
 * the part's text, with a tiny caption so a marked script is unambiguous.
 */
function answerBox(doc, y, height, { x = MARGIN.left, width = CONTENT_W, label = "Answer" } = {}) {
  doc.save().lineWidth(0.6).strokeColor("#9aa3ad").rect(x, y, width, height).stroke().restore();
  doc.font("italic").fontSize(6.2).fillColor("#9aa3ad").text(label, x, y + 3, { width: width - 6, align: "right", lineBreak: false });
  return y + height;
}

/** Height of the box a part earns: 1–2 marks short, 3+ taller. */
function boxHeight(marks) {
  if (marks <= 1) return 52;
  if (marks === 2) return 66;
  if (marks === 3) return 86;
  return 104;
}

/* ------------------------------------------------------------------ *
 * The paper
 * ------------------------------------------------------------------ */

const FEET = {};

/**
 * @param {object} opts
 * @param {object} opts.set      an entry of SETS in myp-math-practice-data.mjs
 * @param {string} opts.outPath
 */
export function buildPracticePaper({ set, outPath }) {
  const doc = createDoc({
    title: set.title,
    subject: set.subject,
    keywords: "MYP mathematics, standard mathematics, topical practice, marking scheme, ibmc.pk",
    quotes: set.quotes,
    outputPath: outPath,
  });
  doc._meta.customChrome = true;
  doc._meta.noHead = true;
  doc.pipe(fs.createWriteStream(outPath));

  const totalMarks = set.questions.reduce(
    (a, q) => a + q.parts.reduce((b, p) => b + (p.marks || 0), 0),
    0
  );
  const paperHead = extra => [
    { text: set.title },
    {
      text: extra
        ? `${set.day} · questions, ${extra}`
        : `${set.day} · ${set.time} · ${totalMarks} marks · marking scheme at the end`,
    },
    { text: "IBMC · ibmc.pk" },
  ];
  const schemeHead = extra => [
    { text: set.title.replace(/practice paper.*$/, "marking scheme") },
    { text: `${set.day}${extra ? ` · marking scheme, ${extra}` : ` · ${totalMarks} marks · Set A`}` },
    { text: "IBMC · ibmc.pk" },
  ];

  // the head box is the same height on every page, so text starts level
  const HEAD_H = 52;
  const drawHead = lines => {
    titleBox(doc, MARGIN.top, { lines });
    safePage(doc);
    return MARGIN.top + HEAD_H + 12;
  };
  /** Start a new page carrying the paper's head box. */
  const newPage = lines => {
    doc.addPage();
    return drawHead(lines);
  };

  // an opening page of instructions, as the IB prints before Question 1
  safePage(doc);
  let y = drawHead(paperHead());
  y = instructions(doc, y, set, totalMarks);

  // Question 1 opens the second page: the name band is on the instructions
  // page, so the questions run without it
  y = newPage(paperHead("Question 1"));


  /* ---------------------------------------------------------------- *
   * Questions
   * ---------------------------------------------------------------- */
  // One question to a page, as an examination paper does it: every question
  // starts at the top of a page, has room to work under each part, and ends with
  // rough work rather than a white gap.
  const pageTop = () => MARGIN.top + HEAD_H + 12;
  const questionHeight = q => {
    let h = richHeight(doc, q.context, { width: CONTENT_W - 30, size: 9 }) + 6;
    for (const part of q.parts) {
      if (!part.text) {
        h += 122; // a printed figure or table
        continue;
      }
      h += richHeight(doc, part.text, { width: CONTENT_W - 78, size: 8.9 }) + boxHeight(part.marks) + 12;
    }
    return h + 8;
  };

  for (const [qi, q] of set.questions.entries()) {
    const need = questionHeight(q);
    const fitsHere = y + need + 150 <= CONTENT_BOTTOM;
    if (qi > 0 || !fitsHere) y = newPage(paperHead());

    doc.font("bold").fontSize(11).fillColor(COLOR.accent).text(`${q.n}`, MARGIN.left, y - 1, { width: 26, lineBreak: false });
    y = richText(doc, q.context, y, { x: MARGIN.left + 30, width: CONTENT_W - 30, size: 9, lineGap: 3.6 }) + 6;

    for (const part of q.parts) {
      // a printed table or figure, with no text of its own
      if (!part.text && part.blank) {
        y = part.blank(doc, y) + 6;
        continue;
      }
      const textX = MARGIN.left + 48;
      const textW = CONTENT_W - 60 - 18;
      const space = part.marks >= 3 ? 78 : 58;
      const top = y;
      doc.font("bold").fontSize(8.9).fillColor(COLOR.text).text(`${part.label})`, MARGIN.left + 30, y, { width: 18, lineBreak: false });
      doc.font("body").fontSize(8).fillColor(COLOR.muted).text(`[${part.marks}]`, MARGIN.left, top, { width: CONTENT_W, align: "right", lineBreak: false });
      const after = richText(doc, part.text, y, { x: textX, width: textW, size: 8.9 });
      if (part.blank) {
        y = part.blank(doc, after + 12);
        y = answerBox(doc, y, Math.max(40, space - 26), { x: textX, width: textW });
      } else {
        y = answerBox(doc, after + 8, boxHeight(part.marks), { x: textX, width: textW });
      }
      y += 6;
    }

    // rough work fills the rest of the question's page, in its own box
    const leftOver = CONTENT_BOTTOM - y - 8;
    if (leftOver > 120) {
      const boxTop = y + 4;
      doc.save().lineWidth(0.5).strokeColor("#b9c0c8").rect(MARGIN.left, boxTop, CONTENT_W, leftOver - 8).stroke().restore();
      doc.font("italic").fontSize(6.6).fillColor("#8b939c").text("Rough work", MARGIN.left + 5, boxTop + 4, { width: 120, lineBreak: false });
      y = boxTop + leftOver - 8;
    }
  }

  /* ---------------------------------------------------------------- *
   * Marking scheme
   *
   * The IB markscheme layout: one bordered table per question, the answers in
   * one column and the notes in the next, marks in the margin as .1 .2 .3, and
   * the Total column carrying the whole question. The M1 / A1 / R1 tag of each
   * bullet is kept beside it, because a student marking their own script needs
   * to know whether they lost a method or an answer.
   * ---------------------------------------------------------------- */
  y = newPage(schemeHead());
  y -= 2;
  y = schemeAbbreviations(doc, y, set);

  for (const [qi, q] of set.questions.entries()) {
    const rows = q.parts.filter(p => p.text);
    const qMarks = rows.reduce((a, p) => a + p.marks, 0);
    const height = rows.reduce((a, p) => a + p.answer.length * 11.2 + 16, 0) + 30;
    if (y + height > CONTENT_BOTTOM) y = newPage(schemeHead("continued"));
    y = schemeTable(doc, y, { q, rows, qMarks });
    y += 10;
  }

  if (y + 130 > CONTENT_BOTTOM) y = newPage(schemeHead("continued"));
  y = schemeCriteria(doc, y + 2, set);

  // the house footer: quote on the left, page number on the right
  stampFooter(doc, doc.bufferedPageRange().count);
  return finish(doc, outPath);
}


/** The instructions page: what the paper is, how long, and how it is marked. */
function instructions(doc, y, set, totalMarks) {
  y = richText(doc, set.intro, y, { size: 8.5, lineGap: 3.6, color: COLOR.muted }) + 5;
  y = richText(
    doc,
    "Written for ibmc.pk in the shape of an MYP examination paper: questions, parts and marks, with a box for every answer. The marking scheme follows the paper and gives the method marks, not only the answers.",
    y,
    { size: 7.6, lineGap: 3.4, color: COLOR.muted }
  ) + 9;

  // name band with the marker's box at its right-hand end
  const bandTop = y - 3;
  doc.save().rect(MARGIN.left, bandTop, CONTENT_W, 15).fill(COLOR.wash).restore();
  richText(doc, "Name .............................................     Class ..................     Date ..............", y - 1, {
    size: 7.6,
    width: CONTENT_W - 180,
    color: COLOR.muted,
    indent: 6,
  });
  const boxW = 148;
  const boxX = MARGIN.left + CONTENT_W - boxW;
  doc.save().rect(boxX, bandTop, boxW, 15).fill("#ffffff").restore();
  doc.save().lineWidth(0.5).strokeColor(COLOR.headRule).rect(boxX, bandTop, boxW, 15).stroke().restore();
  doc.save().moveTo(boxX + 62, bandTop).lineTo(boxX + 62, bandTop + 15).lineWidth(0.4).strokeColor(COLOR.rule).stroke().restore();
  doc.save().moveTo(boxX + boxW - 46, bandTop).lineTo(boxX + boxW - 46, bandTop + 15).lineWidth(0.4).strokeColor(COLOR.rule).stroke().restore();
  doc.font("body").fontSize(7).fillColor(COLOR.muted).text("Marker's use", boxX + 5, bandTop + 4, { width: 54, lineBreak: false });
  doc.text("/", boxX + boxW - 42, bandTop + 4, { width: 8, lineBreak: false });
  doc.text(`${totalMarks}`, boxX + boxW - 32, bandTop + 4, { width: 26, align: "right", lineBreak: false });

  y += 26;

  doc.font("bold").fontSize(9).fillColor(COLOR.text).text("Instructions to candidates", MARGIN.left, y, { width: CONTENT_W });
  y += 15;
  const items = [
    `This paper has ${set.questions.length} questions and ${totalMarks} marks. The time allowed is ${set.time}.`,
    "Answer all the questions. Write your answers in the boxes provided; marks are given for working as well as for the answer, so show the steps.",
    "Where a question says to give an answer to a number of significant figures or decimal places, do so; an answer given to more places is not penalised, but an answer to fewer may lose the answer mark.",
    "A method mark (M1) is earned by a correct method even if the arithmetic then goes wrong. An answer mark (A1) is earned only with the correct answer in the form asked for. A reason mark (R1) is earned by a correct explanation or judgement.",
    "Where a later part depends on an earlier one, the marks follow through: an error in the earlier part does not cost the later marks, provided the method is right.",
    "Unless a question says otherwise, give angles in degrees and use the value of π given in the question.",
  ];
  const pad = 8;
  const innerW = CONTENT_W - pad * 2 - 12;
  const boxH = items.reduce((a, it) => a + richHeight(doc, it, { width: innerW, size: 8.2, lineGap: 3 }) + 2.5, 0) + pad * 2 - 2.5;
  doc.save().lineWidth(0.6).strokeColor(COLOR.headRule).rect(MARGIN.left, y - 4, CONTENT_W, boxH).stroke().restore();
  let cy = y + pad - 4;
  for (const item of items) {
    doc.save().circle(MARGIN.left + pad + 3, cy + 5.4, 1.2).fill(COLOR.text).restore();
    cy = richText(doc, item, cy, { x: MARGIN.left + pad + 12, width: innerW, size: 8.2, lineGap: 3 }) + 2.5;
  }

  y += boxH + 12;
  doc.font("bold").fontSize(9).fillColor(COLOR.text).text("Information", MARGIN.left, y, { width: CONTENT_W });
  y += 15;
  y = richText(
    doc,
    "The marks for each part are given in square brackets beside it. The total is " +
      totalMarks +
      " marks. A full marking scheme follows Question " +
      set.questions.length +
      ": it gives the working expected for every part, not only the answers, so the paper can be marked at home.",
    y,
    { size: 8.2, lineGap: 3 }
  );

  return note(
    doc,
    "About this paper",
    "These questions are written for ibmc.pk in the shape and marking style of an MYP examination paper. They are not reproduced from any IB paper: MYP past papers are not released. Markscheme abbreviations follow the IB's own, and are listed at the start of the marking scheme.",
    y + 10,
    { size: 7.6 }
  );
}

/** Abbreviations and the general marking note, as the IB prints them. */
function schemeAbbreviations(doc, y, set) {
  doc.font("bold").fontSize(9.4).fillColor(COLOR.text).text("Markscheme abbreviations", MARGIN.left, y, { width: CONTENT_W });
  y += 14;

  const rows = [
    ["AM1, AM2", "Alternative method 1, alternative method 2. The script may use either; do not award marks from both."],
    ["OE", "or equivalent: any correct form of the answer earns the mark."],
    ["WTITE", "whatever their intention to explain."],
    ["ECF", "error carried forward: a mark is still earned after an earlier mistake if the working that follows it is otherwise correct, and there is working present."],
    [".1, .2, .3", "bullet notation. One bullet is one mark, and the bullets are aligned with their notes."],
    ["M1, A1, R1", "the kind of mark: method, answer, or reason. A method mark can be earned with a wrong answer; an answer mark cannot be earned without the method unless the answer is the whole of the working."],
  ];
  const width = 96;
  for (const [term, text] of rows) {
    doc.font("bold").fontSize(7.8).fillColor(COLOR.text).text(term, MARGIN.left, y, { width, lineBreak: false });
    y = richText(doc, text, y, { x: MARGIN.left + width, width: CONTENT_W - width, size: 7.8, lineGap: 2.8 }) + 2;
  }

  return note(
    doc,
    "General",
    "Accept any correct form of notation. Do not accept a wrong answer because the working looks right, and do not follow a correct answer through incorrect working: where the answer is right and the method is wrong, no method mark is earned. A question printed with parts follows through from part to part unless the markscheme says otherwise. Where a question asks the candidate to show that, every bullet must be seen.",
    y + 4,
    { size: 7.6 }
  );
}

/** The standard note a bullet earns, where the data does not say otherwise. */
const DEFAULT_NOTE = {
  M1: "Clear line of reasoning in the method",
  A1: "The correct answer, in the form asked for (OE)",
  R1: "A correct reason or judgement",
};

/** The note beside a bullet: the part's own if it has one, else by mark type. */
function noteFor(bullet, part) {
  if (part.notes) return "";
  if (!bullet.tag) return "";
  const detail = bullet.detail ? bullet.detail.replace(/^for\s+/, "").trim() : "";
  if (bullet.tag === "M1") return detail ? `Method: ${detail}` : DEFAULT_NOTE.M1;
  if (bullet.tag === "A1") return detail ? `Answer: ${detail}` : DEFAULT_NOTE.A1;
  return detail ? `Reason: ${detail}` : DEFAULT_NOTE.R1;
}

/**
 * One question of the markscheme, drawn as a bordered table: Q, Answers,
 * Notes, Total. Row heights are measured first, so the table either fits the
 * page whole or moves to the next one.
 */
function schemeTable(doc, y, { q, rows, qMarks }) {
  const padX = 6;
  const padY = 6;
  const cols = [34, CONTENT_W * 0.42, CONTENT_W - 34 - CONTENT_W * 0.42 - 46, 46];
  const xs = [MARGIN.left];
  for (let i = 1; i < cols.length; i++) xs.push(xs[i - 1] + cols[i - 1]);
  const totalW = cols.reduce((a, c) => a + c, 0);
  // bullet number and mark tag occupy a measured gutter, so no text ever
  // starts under them
  const gutter = 34;
  const answersX = xs[1] + padX + gutter;
  const answersW = cols[1] - padX * 2 - gutter;
  const notesX = xs[2] + padX;
  const notesW = cols[2] - padX * 2;

  // measure every row before drawing any of it
  const measured = rows.map(part => {
    const bullets = markBullets(part);
    const notes = part.notes ?? bullets.map(b => noteFor(b, part));
    let h = 0;
    for (const b of bullets) h += Math.max(11, richHeight(doc, b.text, { width: answersW, size: 7.6, lineGap: 2.6 }));
    let nh = 0;
    for (const n of notes) nh += Math.max(11, richHeight(doc, n, { width: notesW, size: 7.4, lineGap: 2.4 }));
    return { part, bullets, notes, h: Math.max(h, nh) + padY * 2, answersH: h, notesH: nh };
  });
  const bodyH = measured.reduce((a, r) => a + r.h, 0);
  const headH = 17;

  // header band
  doc.save().rect(MARGIN.left, y, totalW, headH).fill("#eceff2").restore();
  doc.font("bold").fontSize(7.6).fillColor(COLOR.text);
  doc.text(`Q${q.n}`, xs[0] + padX, y + 5, { width: cols[0] - padX * 2, lineBreak: false });
  doc.text("Answers", xs[1], y + 5, { width: cols[1], align: "center", lineBreak: false });
  doc.text("Notes", xs[2], y + 5, { width: cols[2], align: "center", lineBreak: false });
  doc.text("Total", xs[3], y + 5, { width: cols[3] - padX, align: "right", lineBreak: false });
  let cy = y + headH;

  measured.forEach((row, ri) => {
    doc.font("body").fontSize(7.9).fillColor(COLOR.text).text(row.part.label, xs[0] + padX, cy + padY - 1, { width: cols[0] - padX * 2, lineBreak: false });

    let ay = cy + padY;
    row.bullets.forEach((b, bi) => {
      doc.font("body").fontSize(7.6).fillColor(COLOR.text).text(`${bi + 1}`, xs[1] + padX, ay, { width: 8, lineBreak: false });
      if (b.tag) doc.font("bold").fontSize(6.8).fillColor(COLOR.accent).text(b.tag, xs[1] + padX + 10, ay + 0.6, { width: 22, lineBreak: false });
      ay = richText(doc, b.text, ay, { x: answersX, width: answersW, size: 7.6, lineGap: 2.6 });
    });

    let ny = cy + padY;
    row.notes.forEach(n => {
      if (!n) return;
      ny = richText(doc, n, ny, { x: notesX, width: notesW, size: 7.4, lineGap: 2.4 });
    });

    if (ri === measured.length - 1) {
      doc.font("bold").fontSize(8.6).fillColor(COLOR.text).text(`${qMarks}`, xs[3] + padX, cy + padY, { width: cols[3] - padX * 2, align: "right", lineBreak: false });
    }

    doc.save().lineWidth(0.4).strokeColor("#b9c0c8");
    doc.moveTo(MARGIN.left, cy + row.h).lineTo(MARGIN.left + totalW, cy + row.h).stroke();
    doc.restore();
    cy += row.h;
  });

  // column rules, then the frame around the whole table
  doc.save().lineWidth(0.4).strokeColor("#b9c0c8");
  for (const x of xs.slice(1)) doc.moveTo(x, y).lineTo(x, cy).stroke();
  doc.restore();
  doc.save().lineWidth(0.8).strokeColor("#6a7078").rect(MARGIN.left, y, totalW, headH + bodyH).stroke().restore();

  return cy;
}

/**
 * A part's answer lines become markscheme bullets. The M1 / A1 / R1 that closes
 * a line is pulled out as the bullet's tag, so it can sit in the margin beside
 * the bullet the way the IB prints its mark numbers.
 */
function markBullets(part) {
  return part.answer.map(line => {
    // (M1) may close the line, or be followed by "for ..." or ": ..." detail
    const m = /\(([MAR]\d)([^)]*)\)(.*)$/.exec(line);
    if (!m) return { text: line, tag: null };
    const [, tag, detail, tail] = m;
    const text = (line.slice(0, m.index) + tail).replace(/\s*:\s*$/, "").trim();
    return { text, tag, detail: detail.trim() };
  });
}

/* ------------------------------------------------------------------ *
 * Printed figures and data tables
 *
 * A part may carry `blank`, a function that draws what the question needs in
 * place of ruled space. It is given the y after the part's text and returns
 * the y below what it drew.
 * ------------------------------------------------------------------ */

/** A right triangle with its three labels; no scale is claimed. */
export function triangleFigure(doc, y, { vertical = "12 cm", horizontal = "9 cm", hypotenuse = "?", caption = "", showRight = true } = {}) {
  const x = MARGIN.left + 62;
  const w = 132;
  const h = 84;
  if (caption) {
    doc.font("italic").fontSize(7.2).fillColor(COLOR.muted).text(caption, x, y, { width: 300 });
    y = doc.y + 3;
  }
  const top = y;
  const base = y + h;
  doc.save().lineWidth(0.9).strokeColor(COLOR.text);
  doc.moveTo(x, base).lineTo(x, top).lineTo(x + w, base).lineTo(x, base).stroke();
  doc.restore();
  if (showRight) {
    doc.save().lineWidth(0.5).strokeColor(COLOR.muted);
    doc.moveTo(x, base - 8).lineTo(x + 8, base - 8).lineTo(x + 8, base).stroke();
    doc.restore();
  }
  doc.font("body").fontSize(7.6).fillColor(COLOR.text);
  doc.text(vertical, x - 42, top + h / 2 - 4, { width: 36, align: "right" });
  doc.text(horizontal, x + w / 2 - 26, base + 5, { width: 52, align: "center" });
  // the hypotenuse runs from (x, top) to (x + w, base): label its middle
  doc.text(hypotenuse, x + w / 2 + 8, (top + base) / 2 - 12, { width: 52 });
  return base + 18;
}

/** A cylinder with radius across the top face and height at the side. */
export function cylinderFigure(doc, y, { radius = "35 cm", height = "90 cm", caption = "" } = {}) {
  const rx = 42;
  const ry = 11;
  const h = 84;
  const cx = MARGIN.left + 62 + rx;
  if (caption) {
    doc.font("italic").fontSize(7.2).fillColor(COLOR.muted).text(caption, cx - rx, y, { width: 300 });
    y = doc.y + 3;
  }
  const top = y + ry;
  const bottom = top + h;
  doc.save().lineWidth(0.9).strokeColor(COLOR.text);
  doc.moveTo(cx - rx, top).lineTo(cx - rx, bottom).stroke();
  doc.moveTo(cx + rx, top).lineTo(cx + rx, bottom).stroke();
  doc.ellipse(cx, bottom, rx, ry).stroke();
  doc.ellipse(cx, top, rx, ry).stroke();
  // radius across the top face
  doc.save().lineWidth(0.4).strokeColor(COLOR.muted);
  doc.moveTo(cx, top).lineTo(cx + rx, top).stroke();
  doc.restore();
  doc.restore();
  // height dimension at the right
  const hx = cx + rx + 22;
  doc.save().lineWidth(0.4).strokeColor(COLOR.muted);
  doc.moveTo(hx, top).lineTo(hx, bottom).stroke();
  doc.moveTo(hx - 3, top).lineTo(hx + 3, top).stroke();
  doc.moveTo(hx - 3, bottom).lineTo(hx + 3, bottom).stroke();
  doc.restore();
  doc.font("body").fontSize(7.6).fillColor(COLOR.text);
  doc.text(radius, cx - 12, top + 3, { width: 60, align: "center" });
  doc.text(height, hx + 5, top + h / 2 - 4, { width: 56 });
  return bottom + ry + 16;
}

/** A triangle with two sides and the angle between them. */
export function sasTriangleFigure(doc, y, { a = "9.4 cm", c = "12.6 cm", angle = "40°", caption = "" } = {}) {
  const x0 = MARGIN.left + 62;
  if (caption) {
    doc.font("italic").fontSize(7.2).fillColor(COLOR.muted).text(caption, x0, y, { width: 300 });
    y = doc.y + 3;
  }
  const B = { x: x0 + 26, y: y + 84 };
  const ang = (40 * Math.PI) / 180;
  const A = { x: B.x + 66 * Math.cos(ang), y: B.y - 66 * Math.sin(ang) };
  const C = { x: B.x + 106, y: B.y };
  doc.save().lineWidth(0.9).strokeColor(COLOR.text);
  doc.moveTo(A.x, A.y).lineTo(B.x, B.y).lineTo(C.x, C.y).lineTo(A.x, A.y).stroke();
  doc.restore();
  doc.font("body").fontSize(7.6).fillColor(COLOR.text);
  doc.text("A", A.x - 3, A.y - 14, { width: 20, align: "center" });
  doc.text("B", B.x - 16, B.y - 3, { width: 14, align: "right" });
  doc.text("C", C.x + 5, B.y - 4, { width: 20 });
  doc.text(a, (A.x + B.x) / 2 - 56, (A.y + B.y) / 2 - 6, { width: 34, align: "right" });
  doc.text(c, (B.x + C.x) / 2 - 20, B.y + 5, { width: 40, align: "center" });
  doc.text(angle, B.x + 7, B.y - 24, { width: 40 });
  doc.font("italic").fontSize(7).fillColor(COLOR.muted).text("Diagram not to scale", C.x - 20, B.y + 18, { width: 140 });
  return B.y + 30;
}

/** A table of data, printed in the space of a part. */
export function dataTable(doc, y, { header, rows, widths }) {
  return (
    table(doc, {
      x: MARGIN.left + 62,
      y,
      cols: widths.map(w => ({ w })),
      header: header.map(h => ({ text: h, align: "center" })),
      rows: rows.map(r => r.map(c => ({ text: c, align: "center" }))),
      size: 7.8,
      padY: 3.2,
    }) + 8
  );
}

/* ------------------------------------------------------------------ *
 * The closing note: what part of the paper tested which MYP criterion
 * ------------------------------------------------------------------ */

function schemeCriteria(doc, y, set) {
  doc.font("bold").fontSize(9).fillColor(COLOR.text).text("What the paper assesses", MARGIN.left, y, { width: CONTENT_W });
  y += 14;
  y =
    richText(
      doc,
      "MYP mathematics is assessed against four criteria. A topical practice paper cannot test criterion B fairly, because finding a pattern needs an unfamiliar pattern rather than a recalled topic, so the marks here fall on A and D, with C carried by the working asked for in the answer boxes.",
      y,
      { size: 7.8, lineGap: 2.8 }
    ) + 6;

  return table(doc, {
    y,
    cols: [{ w: 28 }, { w: 142 }, { w: CONTENT_W - 170 - 62 }, { w: 62 }],
    header: ["", "Criterion", "What the examiner looks for", "Here"],
    rows: [
      ["A", "Knowing and understanding", "Selecting and applying the right rule, accurately, in a familiar situation.", "most marks"],
      ["B", "Investigating patterns", "Describing a pattern, testing it, then justifying the general rule.", "not here"],
      ["C", "Communicating", "Notation, units, reasoning, and a labelled diagram where one is needed.", "the working"],
      ["D", "Applying mathematics in real-life contexts", "Choosing a model, using it, and judging whether the answer makes sense.", "the contexts"],
    ],
    size: 7.4,
    padY: 3,
  });
}
