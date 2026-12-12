/**
 * Studio kit for the IBMC study posters.
 *
 * A poster is not a worksheet with bigger type. It is read from two metres
 * away, printed on the office laser printer, and pinned to a wall for a term,
 * so the rules here are different from `../lib.mjs`:
 *
 * - **Greyscale only.** Every mark is a stroke or type in one of four greys.
 *   There are no large filled areas: a laser printer turns a dark block into a
 *   smudge and eats a third of a toner cartridge doing it.
 * - **Lines carry the meaning.** Diagrams are drawn as open paths — axes,
 *   curves, construction lines, annotation arrows — at 0.8–1.4 pt, which is
 *   the range a 600 dpi laser resolves cleanly.
 * - **Type is large and few.** One display size for the title, one for section
 *   heads, one for body, one for formulas. Nothing is set below 7 pt.
 *
 * The page still carries the house footer (quote left, page number right) so a
 * loose sheet can be dated and credited; `stampPages` draws it, and the running
 * head of the resource documents is switched off because the poster has its own.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import fontkit from "fontkit";
import { createDoc, stampPages, MARGIN, CONTENT_W, PAGE, mathText, mathWidth, unitText, COLOR } from "../lib.mjs";

/**
 * PT Sans carries Latin, Greek and the arithmetic signs, but not the geometry
 * or set symbols (∠, ∥, ∈). Anything it lacks is drawn in Libertinus, which is
 * registered as "math" — the same trick `mixedText` uses in the documents.
 */
const FONT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "fonts");
let LATIN = null;
function latinHas(ch) {
  if (!LATIN) LATIN = fontkit.openSync(path.join(FONT_DIR, "PT_Sans-Web-Regular.ttf")).characterSet;
  return LATIN.includes(ch.codePointAt(0));
}

/** Split a plain run into stretches of one face or the other. */
function facesOf(text) {
  const runs = [];
  for (const ch of text) {
    const face = ch === " " || latinHas(ch) ? "body" : "math";
    const last = runs[runs.length - 1];
    if (last && last.face === face) last.text += ch;
    else runs.push({ face, text: ch });
  }
  return runs;
}

function runWidth(doc, text, size, face) {
  return facesOf(text).reduce((w, r) => w + doc.font(r.face === "body" ? face : "math").fontSize(size).widthOfString(r.text), 0);
}

function drawFaces(doc, text, x, baseline, size, color, face) {
  let cx = x;
  for (const r of facesOf(text)) {
    doc
      .font(r.face === "body" ? face : "math")
      .fontSize(size)
      .fillColor(color)
      .text(r.text, cx, baseline, { lineBreak: false, baseline: "alphabetic" });
    cx += doc.widthOfString(r.text);
  }
  return cx - x;
}

/** Poster margins: a little wider than the documents, because posters are pinned. */
export const PAD = { left: 42, right: 42, top: 40 };
export const W = PAGE.width - PAD.left - PAD.right; // 511.28
/** Lowest line a poster may draw on, leaving the footer strip clear. */
export const FLOOR = PAGE.height - 82;

/** Four greys, darkest first. `ink` is type, `hair` is a rule, `rule` a frame. */
export const GREY = {
  ink: "#1a1a1a",
  body: "#333638",
  soft: "#5f6469",
  hair: "#a9aeb4",
  rule: "#7c8288",
  wash: "#f2f2f2",
};

export const FACE = {
  display: 25,
  section: 11.5,
  body: 9.2,
  small: 7.4,
  formula: 13,
};

/** Create a poster document with the house metadata and the footer on. */
export function posterDoc({ title, subject, keywords, quotes, outputPath }) {
  const doc = createDoc({ title, subject, keywords, quotes, outputPath });
  // the poster draws its own head; only the footer is stamped
  doc._meta.noHead = true;
  return doc;
}

export function finishPoster(doc, outPath) {
  stampPages(doc);
  doc.end();
  return outPath;
}

/* ------------------------------------------------------------------ *
 * Head
 * ------------------------------------------------------------------ */

/**
 * The top of every poster: series line, title, standfirst, hairline.
 * `index` and `total` print "1 of 3" on the right, so a wall of posters can be
 * put back in order.
 */
export function head(doc, { series, index, total, title, lead }) {
  const x = PAD.left;
  doc
    .font("bold")
    .fontSize(7.6)
    .fillColor(GREY.soft)
    .text(series.toUpperCase(), x, PAD.top, { width: W - 90, characterSpacing: 1.1, lineBreak: false });
  if (index && total) {
    doc
      .font("bold")
      .fontSize(7.6)
      .fillColor(GREY.soft)
      .text(`${index} OF ${total}`, x, PAD.top, { width: W, align: "right", characterSpacing: 1.1, lineBreak: false });
  }

  let y = PAD.top + 20;
  doc.font("bold").fontSize(FACE.display).fillColor(GREY.ink).text(title, x, y, { width: W, lineGap: 1 });
  y = doc.y + 7;

  if (lead) {
    doc.font("body").fontSize(10.4).fillColor(GREY.body).text(lead, x, y, { width: W - 30, lineGap: 3 });
    y = doc.y + 9;
  }

  // a heavy rule with a short accent above it: the one piece of ornament
  doc.save().lineWidth(2.2).strokeColor(GREY.ink);
  doc.moveTo(x, y).lineTo(x + W, y).stroke();
  doc.lineWidth(0.7).strokeColor(GREY.rule);
  doc.moveTo(x, y + 3.4).lineTo(x + W, y + 3.4).stroke();
  doc.restore();
  return y + 17;
}

/** A section head: numeral, words, and a hairline that runs to the margin. */
export function section(doc, text, y, { x = PAD.left, width = W, num = null } = {}) {
  let cx = x;
  if (num) {
    doc.font("bold").fontSize(8.4).fillColor(GREY.soft).text(String(num), cx, y + 1.6, { lineBreak: false });
    cx += 15;
  }
  doc.font("bold").fontSize(FACE.section).fillColor(GREY.ink).text(text, cx, y, { width: width - (cx - x), lineBreak: false });
  const tw = doc.widthOfString(text);
  const lineY = y + FACE.section * 0.62;
  doc
    .save()
    .lineWidth(0.6)
    .strokeColor(GREY.hair)
    .moveTo(cx + tw + 10, lineY)
    .lineTo(x + width, lineY)
    .stroke()
    .restore();
  return y + FACE.section + 8;
}

/* ------------------------------------------------------------------ *
 * Text
 * ------------------------------------------------------------------ */

/**
 * Body prose with the inline maths the other resources use:
 * `x^{2}`, `[frac a / b]`, `[sqrt 17]` and the Greek characters themselves.
 * Wraps on words, not characters.
 */
export function text(doc, src, y, { x = PAD.left, width = W, size = FACE.body, color = GREY.body, gap = 2.2, italic = false } = {}) {
  const words = String(src).split(/\s+/).filter(Boolean);
  doc.font("body").fontSize(size);
  const space = doc.widthOfString(" ");
  let cx = x;
  const top = y;
  let line = 1;
  for (const word of words) {
    const w = wordWidth(doc, word, size);
    if (cx + w > x + width && cx > x) {
      cx = x;
      y += size * 1.34 + gap;
      line++;
    }
    drawWord(doc, word, cx, y + size * 0.82, size, color, italic);
    cx += w + space;
  }
  return top + line * (size * 1.34 + gap);
}

const MATHISH = /[[\]^{}]|\\(frac|sqrt)/;

function wordWidth(doc, word, size) {
  if (!MATHISH.test(word)) return runWidth(doc, word.replace(/\\/g, ""), size, "body");
  return measureUnits(doc, parseInline(word), size);
}

/** Split a word into plain runs and script/frac units, so it can be measured. */
function parseInline(word) {
  const out = [];
  const re = /\[frac ([^\]]+)\]|\[sqrt ([^\]]+)\]|\^\{([^}]*)\}|\^([A-Za-z0-9+−-])|_\{([^}]*)\}|_([A-Za-z0-9+−-])/g;
  let last = 0;
  let m;
  while ((m = re.exec(word))) {
    if (m.index > last) out.push({ kind: "text", text: word.slice(last, m.index) });
    if (m[1]) {
      const [num, den] = m[1].split("/").map(s => s.trim());
      out.push({ kind: "frac", num, den });
    } else if (m[2]) out.push({ kind: "sqrt", text: m[2] });
    else if (m[3] !== undefined) out.push({ kind: "sup", text: m[3] });
    else if (m[4]) out.push({ kind: "sup", text: m[4] });
    else if (m[5] !== undefined) out.push({ kind: "sub", text: m[5] });
    else if (m[6]) out.push({ kind: "sub", text: m[6] });
    last = re.lastIndex;
  }
  if (last < word.length) out.push({ kind: "text", text: word.slice(last) });
  return out;
}

const SCRIPT = 0.66;

function unitW(doc, u, size) {
  if (u.kind === "frac") return runW(doc, u.num, size * 0.86) + size * 0.3 + runW(doc, u.den, size * 0.86);
  const s = u.kind === "sup" || u.kind === "sub" ? size * SCRIPT : size;
  if (u.kind === "text") return runWidth(doc, u.text, s, "body");
  doc.font("math").fontSize(s);
  return doc.widthOfString(u.text);
}

function runW(doc, src, size) {
  return parseInline(src).reduce((w, u) => w + unitW(doc, u, size), 0);
}

function measureUnits(doc, list, size) {
  return list.reduce((w, u) => w + unitW(doc, u, size), 0);
}

function drawWord(doc, word, x, baseline, size, color, italic) {
  if (!MATHISH.test(word)) {
    drawFaces(doc, word.replace(/\\/g, ""), x, baseline, size, color, italic ? "italic" : "body");
    return;
  }
  let cx = x;
  for (const u of parseInline(word)) {
    if (u.kind === "frac") {
      const s = size * 0.86;
      cx += runW(doc, u.num, s);
      doc.font("math").fontSize(s).fillColor(color).text("/", cx, baseline, { lineBreak: false, baseline: "alphabetic" });
      cx += doc.widthOfString("/");
      cx += drawRunInline(doc, u.den, cx, baseline, s, color);
      continue;
    }
    if (u.kind === "sqrt") {
      const w = doc.font("math").fontSize(size).widthOfString(u.text);
      doc.save().lineWidth(Math.max(0.5, size * 0.05)).strokeColor(color);
      doc
        .moveTo(cx + 0.6, baseline - size * 0.26)
        .lineTo(cx + size * 0.2, baseline + size * 0.06)
        .lineTo(cx + size * 0.44, baseline - size * 0.78)
        .lineTo(cx + size * 0.44 + w + size * 0.16, baseline - size * 0.78)
        .stroke();
      doc.restore();
      doc.font("math").fontSize(size).fillColor(color).text(u.text, cx + size * 0.5, baseline, { lineBreak: false, baseline: "alphabetic" });
      cx += w + size * 0.72;
      continue;
    }
    const s = u.kind === "sup" || u.kind === "sub" ? size * SCRIPT : size;
    const dy = u.kind === "sup" ? -size * 0.34 : u.kind === "sub" ? size * 0.16 : 0;
    if (u.kind === "text") {
      cx += drawFaces(doc, u.text, cx, baseline + dy, s, color, "body");
    } else {
      doc.font("math").fontSize(s).fillColor(color).text(u.text, cx, baseline + dy, { lineBreak: false, baseline: "alphabetic" });
      cx += doc.widthOfString(u.text);
    }
  }
}

function drawRunInline(doc, src, x, baseline, size, color) {
  let cx = x;
  for (const u of parseInline(src)) {
    const s = u.kind === "sup" || u.kind === "sub" ? size * SCRIPT : size;
    if (u.kind === "text") {
      cx += drawFaces(doc, u.text, cx, baseline, s, color, "body");
    } else {
      doc.font("math").fontSize(s).fillColor(color).text(u.text, cx, baseline, { lineBreak: false, baseline: "alphabetic" });
      cx += doc.widthOfString(u.text);
    }
  }
  return cx - x;
}

/** The width a plain string would occupy in the body face. */
export function textWidth(doc, str, size = FACE.body) {
  return runWidth(doc, String(str), size, "body");
}

/** A bulleted list at poster scale; the bullet is a small stroked square. */
export function bullets(doc, items, y, { x = PAD.left, width = W, size = FACE.body, gap = 3.4, mark = "square" } = {}) {
  const indent = 13;
  for (const item of items) {
    const h = text(doc, item, y, { x: x + indent, width: width - indent, size });
    void 0;
    if (mark === "square") {
      doc.save().lineWidth(0.9).strokeColor(GREY.ink).rect(x + 1, y + size * 0.38, 3.4, 3.4).stroke().restore();
    } else {
      doc.save().lineWidth(1.4).strokeColor(GREY.ink).moveTo(x + 1, y + size * 0.5).lineTo(x + 6, y + size * 0.5).stroke().restore();
    }
    y = Math.max(h, y + size * 1.34) + gap;
  }
  return y;
}

/* ------------------------------------------------------------------ *
 * Formulas
 * ------------------------------------------------------------------ */

/** A display formula, centred in a box, set in Libertinus (italic letters). */
export function formula(doc, src, y, { x = PAD.left, width = W, size = FACE.formula, color = GREY.ink, align = "center" } = {}) {
  const w = mathWidth(doc, src, size);
  const fx = align === "center" ? x + (width - w) / 2 : x;
  mathText(doc, src, fx, y + size * 0.86, { size, color });
  return y + size * 1.5;
}

/** A formula on a shaded strip: the "remember this one" treatment. */
export function formulaStrip(doc, src, y, { x = PAD.left, width = W, size = FACE.formula, label } = {}) {
  const h = size * 1.5 + (label ? 14 : 6);
  doc.save().rect(x, y, width, h).fill(GREY.wash).restore();
  if (label) {
    doc.font("bold").fontSize(7).fillColor(GREY.soft).text(label.toUpperCase(), x + 10, y + 6, { characterSpacing: 0.8, lineBreak: false });
  }
  const w = mathWidth(doc, src, size);
  mathText(doc, src, x + (width - w) / 2, y + h - size * 0.5, { size, color: GREY.ink });
  return y + h;
}

/* ------------------------------------------------------------------ *
 * Panels and figures
 * ------------------------------------------------------------------ */

/**
 * A framed panel with an optional corner caption. Returns the inner rectangle
 * so the caller can draw a figure inside it without guessing the padding.
 */
export function panel(doc, x, y, w, h, { caption, label, weight = 0.7, pad = 9 } = {}) {
  doc.save().lineWidth(weight).strokeColor(GREY.rule).rect(x, y, w, h).stroke().restore();
  if (label) {
    doc.font("bold").fontSize(7.2).fillColor(GREY.soft).text(label.toUpperCase(), x + pad, y + pad - 2, { characterSpacing: 0.7, lineBreak: false, width: w - pad * 2 });
  }
  if (caption) {
    doc
      .font("italic")
      .fontSize(FACE.small)
      .fillColor(GREY.soft)
      .text(caption, x + pad, y + h - pad - FACE.small, { width: w - pad * 2, align: "center", lineBreak: false });
  }
  return { x: x + pad, y: y + pad + (label ? 9 : 0), w: w - pad * 2, h: h - pad * 2 - (label ? 9 : 0), bottom: y + h - pad };
}

/** A thin axis with an arrow head, drawn as three strokes. */
export function axis(doc, x1, y1, x2, y2, { weight = 0.8, dash = null, color = GREY.rule, head = true } = {}) {
  doc.save().lineWidth(weight).strokeColor(color);
  if (dash) doc.dash(dash[0], { space: dash[1] });
  doc.moveTo(x1, y1).lineTo(x2, y2).stroke();
  doc.undash();
  if (head) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const s = 4.2;
    doc
      .moveTo(x2, y2)
      .lineTo(x2 - s * Math.cos(a - 0.42), y2 - s * Math.sin(a - 0.42))
      .moveTo(x2, y2)
      .lineTo(x2 - s * Math.cos(a + 0.42), y2 - s * Math.sin(a + 0.42))
      .stroke();
  }
  doc.restore();
}

/** A freehand annotation arrow, for pointing at a feature of a figure. */
export function pointer(doc, x1, y1, x2, y2, { color = GREY.ink, weight = 0.7 } = {}) {
  axis(doc, x1, y1, x2, y2, { weight, color });
}

/** A small filled-in tick label under an axis. */
export function tickLabel(doc, t, x, y, { size = 6.8, align = "center", width = 40, color = GREY.soft } = {}) {
  doc.font("body").fontSize(size).fillColor(color).text(String(t), x - width / 2, y, { width, align, lineBreak: false });
}

/** A stroked curve through sampled points: y = f(t) over t in [t0, t1]. */
export function curve(doc, pt, t0, t1, { weight = 1.3, color = GREY.ink, steps = 90, dash = null } = {}) {
  doc.save().lineWidth(weight).strokeColor(color);
  if (dash) doc.dash(dash[0], { space: dash[1] });
  let first = true;
  for (let i = 0; i <= steps; i++) {
    const t = t0 + ((t1 - t0) * i) / steps;
    const [x, y] = pt(t);
    first ? doc.moveTo(x, y) : doc.lineTo(x, y);
    first = false;
  }
  doc.stroke();
  doc.undash();
  doc.restore();
}

/** A dashed guide between two points — "the axis of symmetry" style. */
export function guide(doc, x1, y1, x2, y2, { color = GREY.hair } = {}) {
  axis(doc, x1, y1, x2, y2, { weight: 0.65, color, dash: [2.2, 2.4], head: false });
}

/** A dot at a named point of a figure. */
export function node(doc, x, y, { r = 2.1, color = GREY.ink } = {}) {
  doc.save().lineWidth(1).fillColor(color).strokeColor(color).circle(x, y, r).fillAndStroke("#ffffff", color).restore();
}

/** Type on a figure: small, upright, dark enough to read at arm's length. */
export function figLabel(doc, t, x, y, { size = 7.6, color = GREY.ink, align = "center", width = 80 } = {}) {
  // `x` is the anchor the text is aligned to: its centre, its left edge, or its right edge
  const left = align === "left" ? x : align === "right" ? x - width : x - width / 2;
  doc.font("body").fontSize(size).fillColor(color).text(t, left, y, { width, align, lineBreak: false });
}

export { mathText, mathWidth, unitText, COLOR, MARGIN, CONTENT_W, PAGE };
