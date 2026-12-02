/**
 * Shared layout toolkit for the IBMC printable resources.
 *
 * Everything is drawn by hand on an A4 canvas: a running head, a hairline rule,
 * a footer with a quote on the left and the page number on the right. The look
 * is meant to be an ordinary academic worksheet, not a poster — one accent
 * colour, hairlines, and PT Sans throughout.
 */
import PDFDocument from "pdfkit";
import fontkit from "fontkit";
import { fileURLToPath } from "node:url";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** Footer credit for the rotating quotes. */
export const DEFAULT_ATTRIBUTION = "S. Abdul Hakim";

/** Codepoints PT Sans can draw; anything else is set in Libertinus Serif. */
let LATIN_CMAP = null;
function latinHas(ch) {
  if (!LATIN_CMAP) {
    const f = fontkit.openSync(path.join(HERE, "fonts", "PT_Sans-Web-Regular.ttf"));
    LATIN_CMAP = f.characterSet;
  }
  return LATIN_CMAP.includes(ch.codePointAt(0));
}
const FONT_DIR = path.join(HERE, "fonts");

export const PAGE = { width: 595.28, height: 841.89 };
export const MARGIN = { left: 48, right: 48, top: 76, bottom: 78 };
export const CONTENT_W = PAGE.width - MARGIN.left - MARGIN.right; // 499.28
export const CONTENT_BOTTOM = PAGE.height - MARGIN.bottom; // 763.89

export const COLOR = {
  accent: "#006cac",
  text: "#282728",
  muted: "#6a7078",
  rule: "#d5d9de",
  headRule: "#9aa3ad",
  wash: "#f4f6f8",
};



const SYMBOLS = {
  // Greek
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε",
  zeta: "ζ", eta: "η", theta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ",
  nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", upsilon: "υ",
  phi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
  Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
  // operators and relations
  times: "×", cdot: "·", div: "÷", pm: "±", mp: "∓",
  le: "≤", ge: "≥", neq: "≠", approx: "≈", equiv: "≡", sim: "∼",
  propto: "∝", infty: "∞", partial: "∂", nabla: "∇",
  rightarrow: "→", to: "→", leftarrow: "←", Rightarrow: "⇒", Leftarrow: "⇐",
  Leftrightarrow: "⇔", leftrightarrow: "↔",
  in: "∈", notin: "∉", cup: "∪", cap: "∩", subset: "⊂", subseteq: "⊆",
  emptyset: "∅", forall: "∀", exists: "∃", therefore: "∴",
  int: "∫", sum: "∑", prod: "∏", sqrt: "√", angle: "∠", perp: "⊥",
  parallel: "∥", degree: "°", prime: "′", mid: "|", vert: "|",
  // number sets
  mathbbR: "ℝ", mathbbN: "ℕ", mathbbZ: "ℤ", mathbbQ: "ℚ", mathbbC: "ℂ",
  mathbbP: "ℙ", mathbbE: "𝔼",
  // dashes and marks
  emdash: "—", endash: "–", minus: "−", ldots: "…", dots: "…",
};

const GLYPH_CACHE = new Map();

/** Warn (once) about characters PT Sans cannot draw, so they never ship as boxes. */
export function checkGlyphs(doc, text) {
  if (!process.env.IBMC_CHECK_GLYPHS) return text;
  const font = doc._font;
  for (const ch of String(text)) {
    if (ch === "\n" || ch === " ") continue;
    const key = ch;
    if (!GLYPH_CACHE.has(key)) {
      let ok = true;
      try {
        ok = font.font.hasGlyphForCodePoint(ch.codePointAt(0));
      } catch {
        ok = true;
      }
      GLYPH_CACHE.set(key, ok);
    }
    if (!GLYPH_CACHE.get(key)) {
      console.warn(`[glyph] PT Sans has no glyph for ${JSON.stringify(ch)} (U+${ch.codePointAt(0).toString(16).toUpperCase()}) in: ${String(text).slice(0, 70)}`);
    }
  }
  return text;
}

export function widthOf(cols) {
  return cols.reduce((a, c) => a + c, 0);
}

/** Register fonts once per document and return the doc. */
export function createDoc({ title, subject, keywords, quotes, outputPath }) {
  const doc = new PDFDocument({
    size: "A4",
    margins: { ...MARGIN },
    bufferPages: true,
    info: {
      Title: title ?? "",
      Author: "IBMC — ibmc.pk",
      Subject: subject ?? "",
      Keywords: keywords ?? "IB MYP sciences, ibmc.pk",
      Creator: "IBMC resource builder (ibmc.pk)",
    },
  });

  doc.registerFont("body", path.join(FONT_DIR, "PT_Sans-Web-Regular.ttf"));
  doc.registerFont("bold", path.join(FONT_DIR, "PT_Sans-Web-Bold.ttf"));
  doc.registerFont("italic", path.join(FONT_DIR, "PT_Sans-Web-Italic.ttf"));
  doc.registerFont("bolditalic", path.join(FONT_DIR, "PT_Sans-Web-BoldItalic.ttf"));
  // Libertinus Serif carries the full maths inventory (Greek, ∫ ∑ √ ∈ ℕ ℚ ⇒),
  // which PT Sans does not, so expressions are set in it rather than patched.
  doc.registerFont("math", path.join(FONT_DIR, "LibertinusSerif-Regular.ttf"));
  doc.registerFont("mathitalic", path.join(FONT_DIR, "LibertinusSerif-Italic.ttf"));
  doc.registerFont("mathbold", path.join(FONT_DIR, "LibertinusSerif-Bold.ttf"));
  doc.registerFont("mathbolditalic", path.join(FONT_DIR, "LibertinusSerif-BoldItalic.ttf"));
  doc.registerFont("fallback", path.join(FONT_DIR, "LibertinusSerif-Regular.ttf"));

  doc._meta = { title, quotes: quotes ?? [], outputPath };
  doc._pageStart = true;
  doc.font("body").fontSize(8.8).fillColor(COLOR.text);
  return doc;
}

/* ------------------------------------------------------------------ *
 * Inline maths
 *
 * Syntax:  _x or _{..} subscript     ^2 or ^{..} superscript
 *          \frac{a}{b}  \sqrt{x}  \mathbb{R}  \rho  \theta  \int  \le ...
 *
 * Everything is drawn in Libertinus Serif, because PT Sans has no Greek and no
 * maths operators. Latin letters are italic, digits and operators upright.
 * ------------------------------------------------------------------ */

const MATHBB = { R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ", P: "ℙ", E: "𝔼" };

const TOKEN_RE = /\\mathbb\{[A-Za-z]\}|\\[a-zA-Z]+|\\.|[_^]|[{}]|\s+|./gsu;

function classify(ch) {
  if (/[A-Za-z]/.test(ch)) return "var";
  if (/[\u0370-\u03ff\u2100-\u214f\u1d400-\u1d7ff]/.test(ch)) return "var";
  return "op";
}

function tokenize(src) {
  return src.match(TOKEN_RE) ?? [];
}

/**
 * Recursive-descent parse into a node list:
 *   run    { text, kind }
 *   script { shift: 'sub'|'sup', nodes }
 *   frac   { num, den }
 *   sqrt   { nodes }
 */
export function parseMath(src) {
  const tokens = tokenize(src);
  let i = 0;

  const group = (closing) => {
    const nodes = [];
    while (i < tokens.length) {
      const tok = tokens[i];
      if (closing && tok === closing) {
        i++;
        return nodes;
      }
      if (tok === "{" || tok === "}") {
        i++;
        continue;
      }
      const atom = readAtom();
      if (!atom) continue;
      nodes.push(atom);
      // attach any following sub/superscripts to this atom
      while (i < tokens.length && (tokens[i] === "_" || tokens[i] === "^")) {
        const shift = tokens[i] === "_" ? "sub" : "sup";
        i++;
        nodes.push({ type: "script", shift, nodes: readArgument() });
      }
    }
    return nodes;
  };

  const readAtom = () => {
    const tok = tokens[i++];
    if (tok === undefined) return null;
    if (tok === "\\frac") {
      return { type: "frac", num: readArgument(), den: readArgument() };
    }
    if (tok === "\\sqrt") {
      return { type: "sqrt", nodes: readArgument() };
    }
    if (tok.startsWith("\\mathbb{")) {
      return { type: "run", text: MATHBB[tok.slice(8, 9)] ?? tok.slice(8, 9), kind: "var" };
    }
    if (tok === "\\," || tok === "\\;" || tok === "\\!") {
      return { type: "run", text: " ", kind: "op" };
    }
    if (tok.startsWith("\\") && SYMBOLS[tok.slice(1)] !== undefined) {
      return { type: "run", text: SYMBOLS[tok.slice(1)], kind: "sym" };
    }
    if (tok.startsWith("\\")) {
      return { type: "run", text: tok.slice(1), kind: "op" };
    }
    if (tok === " ") return { type: "run", text: " ", kind: "op" };
    return { type: "run", text: tok, kind: classify(tok) };
  };

  const readArgument = () => {
    if (tokens[i] === "{") {
      i++;
      return group("}");
    }
    const atom = readAtom();
    return atom ? [atom] : [];
  };

  return group(null);
}

const SHIFT_SIZE = 0.7;
const FRAC_SIZE = 0.84;

function fontFor(kind, bold) {
  if (kind === "var") return bold ? "mathbolditalic" : "mathitalic";
  return bold ? "mathbold" : "math";
}

/** Measure a node list: width plus ascent/descent about the baseline. */
export function measureMath(doc, nodes, size = 8.8) {
  let w = 0;
  let asc = size * 0.72;
  let desc = size * 0.22;

  for (const node of nodes) {
    if (node.type === "run") {
      doc.font(fontFor(node.kind)).fontSize(size);
      w += doc.widthOfString(node.text);
      // a trailing space should not add height
      continue;
    }
    if (node.type === "script") {
      const inner = measureMath(doc, node.nodes, size * SHIFT_SIZE);
      w += inner.w;
      if (node.shift === "sup") asc = Math.max(asc, size * 0.34 + inner.asc + inner.desc * 0.6);
      else desc = Math.max(desc, size * 0.2 + inner.desc);
      continue;
    }
    if (node.type === "frac") {
      const inner = size * FRAC_SIZE;
      const n = measureMath(doc, node.num, inner);
      const d = measureMath(doc, node.den, inner);
      w += Math.max(n.w, d.w) + size * 0.28;
      asc = Math.max(asc, size * 0.42 + n.asc + n.desc);
      desc = Math.max(desc, size * 0.3 + d.asc + d.desc);
      continue;
    }
    if (node.type === "sqrt") {
      const inner = measureMath(doc, node.nodes, size);
      w += inner.w + size * 0.62;
      asc = Math.max(asc, inner.asc + size * 0.08);
      desc = Math.max(desc, inner.desc);
    }
  }
  return { w, asc, desc };
}

export function mathWidth(doc, src, size = 8.8) {
  return measureMath(doc, parseMath(src), size).w;
}

/** Draw a node list at (x, baseline); returns the advance width. */
export function drawMath(doc, nodes, x, baseline, size = 8.8, color = COLOR.text) {
  let cx = x;

  for (const node of nodes) {
    if (node.type === "run") {
      doc
        .font(fontFor(node.kind))
        .fontSize(size)
        .fillColor(color)
        .text(node.text, cx, baseline, { lineBreak: false, baseline: "alphabetic" });
      cx += doc.widthOfString(node.text);
      continue;
    }

    if (node.type === "script") {
      const s = size * SHIFT_SIZE;
      const dy = node.shift === "sup" ? -size * 0.38 : size * 0.16;
      cx += drawMath(doc, node.nodes, cx, baseline + dy, s, color);
      continue;
    }

    if (node.type === "frac") {
      const inner = size * FRAC_SIZE;
      const n = measureMath(doc, node.num, inner);
      const d = measureMath(doc, node.den, inner);
      const barW = Math.max(n.w, d.w);
      const pad = size * 0.14;
      const barY = baseline - size * 0.26;
      drawMath(doc, node.num, cx + pad + (barW - n.w) / 2, barY - size * 0.14 - n.desc, inner, color);
      drawMath(doc, node.den, cx + pad + (barW - d.w) / 2, barY + size * 0.14 + d.asc, inner, color);
      doc
        .save()
        .moveTo(cx + pad, barY)
        .lineTo(cx + pad + barW, barY)
        .lineWidth(Math.max(0.45, size * 0.05))
        .strokeColor(color)
        .stroke()
        .restore();
      cx += barW + pad * 2;
      continue;
    }

    if (node.type === "sqrt") {
      const inner = measureMath(doc, node.nodes, size);
      const top = baseline - inner.asc - size * 0.06;
      const bottom = baseline + inner.desc;
      const w = inner.w;
      // radical sign, drawn as a stroked path so it meets the overbar exactly
      doc.save().lineWidth(Math.max(0.5, size * 0.06)).strokeColor(color);
      doc
        .moveTo(cx + size * 0.06, baseline - size * 0.12)
        .lineTo(cx + size * 0.22, baseline + size * 0.06)
        .lineTo(cx + size * 0.42, top)
        .stroke();
      doc.moveTo(cx + size * 0.42, top).lineTo(cx + size * 0.42 + w + size * 0.2, top).stroke();
      doc.restore();
      drawMath(doc, node.nodes, cx + size * 0.5, baseline, size, color);
      cx += w + size * 0.62;
    }
  }

  doc.font("body").fontSize(size);
  return cx - x;
}

/** Measure-and-draw a source string at a baseline. */
export function mathText(doc, src, x, baseline, { size = 8.8, color = COLOR.text } = {}) {
  return drawMath(doc, parseMath(src), x, baseline, size, color);
}

const NON_LATIN_RE = /[^\x00-\x7F\u00A0-\u00FF\u2010-\u201F\u2020-\u2027]/;

/**
 * Draw a prose string that may contain Greek letters, switching face for those
 * characters only. Used for syllabus rows such as "Definition of cosθ, sinθ".
 */
export function mixedText(doc, text, x, y, { size = 8, width, color = COLOR.text, lineGap = 1.3, align = "left" } = {}) {
  const needsFallback = ch => NON_LATIN_RE.test(ch) && !latinHas(ch);
  if (![...String(text)].some(needsFallback)) {
    doc.font("body").fontSize(size).fillColor(color).text(text, x, y, { width, lineGap, align });
    return;
  }
  // split into runs of characters PT Sans has and characters it does not
  const parts = [];
  for (const ch of String(text)) {
    const fb = needsFallback(ch);
    const last = parts[parts.length - 1];
    if (last && last.fb === fb) last.text += ch;
    else parts.push({ text: ch, fb });
  }
  let cx = x;
  let cy = y;
  for (const part of parts) {
    doc.font(part.fb ? "math" : "body").fontSize(size).fillColor(color);
    const w = doc.widthOfString(part.text);
    if (width && cx + w > x + width && cx > x) {
      cx = x;
      cy += doc.currentLineHeight() + lineGap;
    }
    doc.text(part.text, cx, cy, { lineBreak: false });
    cx += w;
  }
  doc.font("body").fontSize(size);
  doc.y = cy + doc.currentLineHeight() + lineGap;
}

/** Draw upright text with sub/superscripts: m s^{−2}, dm^{3}, J g^{−1} °C^{−1}. */
export function unitText(doc, src, x, baseline, { size = 8, color = COLOR.text } = {}) {
  let cx = x;
  for (const part of src.split(/([_^]\{[^}]*\})/).filter(Boolean)) {
    const m = /^([_^])\{([^}]*)\}$/.exec(part);
    const s = m ? size * SHIFT_SIZE : size;
    const y = baseline + (m ? (m[1] === "sup" ? -size * 0.32 : size * 0.18) : 0);
    doc.font("body").fontSize(s).fillColor(color).text(m ? m[2] : part, cx, y, { lineBreak: false, baseline: "alphabetic" });
    cx += doc.widthOfString(m ? m[2] : part);
  }
  doc.font("body").fontSize(size);
  return cx - x;
}

export function unitWidth(doc, src, size = 8) {
  return src
    .split(/([_^]\{[^}]*\})/)
    .filter(Boolean)
    .reduce((w, part) => {
      const m = /^([_^])\{([^}]*)\}$/.exec(part);
      doc.font("body").fontSize(m ? size * SHIFT_SIZE : size);
      return w + doc.widthOfString(m ? m[2] : part);
    }, 0);
}

export function lineHeight(doc, size, lineGap = 1.6) {
  doc.font("body").fontSize(size);
  return doc.currentLineHeight() + lineGap;
}

/* ------------------------------------------------------------------ *
 * Text blocks
 * ------------------------------------------------------------------ */

export function titleBlock(doc, { kicker, title, lead, meta }) {
  const x = MARGIN.left;
  let y = MARGIN.top;

  if (kicker) {
    doc
      .font("bold")
      .fontSize(7.2)
      .fillColor(COLOR.accent)
      .text(kicker.toUpperCase(), x, y, { characterSpacing: 1.1 });
    y += 13;
  }

  doc.font("bold").fontSize(19).fillColor(COLOR.text).text(title, x, y, { width: CONTENT_W, lineGap: 1 });
  y = doc.y + 5;

  if (lead) {
    doc.font("body").fontSize(9).fillColor(COLOR.muted).text(lead, x, y, { width: CONTENT_W, lineGap: 2 });
    y = doc.y + 4;
  }

  if (meta) {
    doc.font("italic").fontSize(7.4).fillColor(COLOR.muted).text(meta, x, y, { width: CONTENT_W });
    y = doc.y + 2;
  }

  hr(doc, y, { color: COLOR.accent, width: 1 });
  return y + 14;
}

export function hr(doc, y, { color = COLOR.rule, width = 0.5, x = MARGIN.left, w = CONTENT_W } = {}) {
  doc.save().moveTo(x, y).lineTo(x + w, y).lineWidth(width).strokeColor(color).stroke().restore();
}

export function heading(doc, text, y, { size = 10.5, rule = true, color = COLOR.text } = {}) {
  doc.font("bold").fontSize(size).fillColor(color).text(text, MARGIN.left, y, { width: CONTENT_W });
  const ny = doc.y + 3;
  if (rule) hr(doc, ny, { color: COLOR.headRule, width: 0.6 });
  return ny + 7;
}

export function para(doc, text, y, { size = 8.8, width = CONTENT_W, x = MARGIN.left, color = COLOR.text, gap = 6, italic = false } = {}) {
  checkGlyphs(doc, text);
  doc
    .font(italic ? "italic" : "body")
    .fontSize(size)
    .fillColor(color)
    .text(text, x, y, { width, lineGap: 1.7, align: "left" });
  return doc.y + gap;
}

export function bulletList(doc, items, y, { x = MARGIN.left, width = CONTENT_W, size = 8.6, gap = 2.6, bullet = "•", indent = 9 } = {}) {
  let cy = y;
  for (const item of items) {
    doc.font("body").fontSize(size).fillColor(COLOR.text);
    doc.text(bullet, x, cy, { width: indent, lineBreak: false });
    doc.text(item, x + indent, cy, { width: width - indent, lineGap: 1.5 });
    cy = doc.y + gap;
  }
  return cy;
}

export function numberedList(doc, items, y, { x = MARGIN.left, width = CONTENT_W, size = 8.4, gap = 2.4, start = 1, indent = 14 } = {}) {
  let cy = y;
  items.forEach((item, i) => {
    const n = `${start + i}.`;
    doc.font("bold").fontSize(size).fillColor(COLOR.muted).text(n, x, cy, { width: indent, lineBreak: false });
    doc.font("body").fontSize(size).fillColor(COLOR.text).text(item, x + indent, cy, { width: width - indent, lineGap: 1.4 });
    cy = doc.y + gap;
  });
  return cy;
}

/**
 * Shared fitting rule: a block taller than the space left starts a new page,
 * unless what is left is too short to be useful — then it is pulled up.
 */
export function fits(y, h, bottom = CONTENT_BOTTOM, minKeep = 64) {
  if (y + h <= bottom) return { y, broke: false };
  if (bottom - y < minKeep) {
    doc_addPageHack = null;
    return { y, broke: true, orphan: true };
  }
  return { y, broke: true, orphan: false };
}

let doc_addPageHack = null;

/** A quiet callout: light wash, no border, accent label. Kept whole. */
export function note(doc, label, text, y, { x = MARGIN.left, width = CONTENT_W, size = 8.2 } = {}) {
  const pad = 8;
  doc.font("body").fontSize(size);
  const h = doc.heightOfString(text, { width: width - pad * 2, lineGap: 1.5 }) + pad * 2 + (label ? 11 : 0);
  const fit = fits(y, h);
  if (fit.broke) {
    if (fit.orphan) y = CONTENT_BOTTOM - h - 2;
    else {
      doc.addPage();
      y = MARGIN.top;
    }
  }
  doc.save().rect(x, y, width, h).fill(COLOR.wash).restore();
  let cy = y + pad;
  if (label) {
    doc.font("bold").fontSize(7).fillColor(COLOR.accent).text(label.toUpperCase(), x + pad, cy, { characterSpacing: 0.8 });
    cy = doc.y + 3;
  }
  doc.font("body").fontSize(size).fillColor(COLOR.text).text(text, x + pad, cy, { width: width - pad * 2, lineGap: 1.5 });
  return y + h + 8;
}

/* ------------------------------------------------------------------ *
 * Tables
 * ------------------------------------------------------------------ */

/**
 * Table with automatic pagination and a repeated header.
 *
 * A cell may be a string, or `{ math }`, `{ unit }`, `{ bold }` or
 * `{ lines: [...] }`. Maths rows are measured from the real expression so a
 * fraction or root never collides with the row above.
 */
export function table(doc, { x = MARGIN.left, y, cols, header, rows, size = 8, padY = 4, padX = 7, zebra = true, bottom = CONTENT_BOTTOM, repeatHeader = true }) {
  const widths = cols.map(c => (typeof c === "number" ? c : c.w));
  const totalW = widthOf(widths);
  const xOf = (i) => x + widthOf(widths.slice(0, i));
  let cy = y;

  const cellMetrics = (cell, w, sz) => {
    const inner = w - padX * 2;
    if (cell == null) return { h: sz + 2, asc: sz * 0.72, desc: sz * 0.22 };
    if (typeof cell === "object" && cell.lines) {
      doc.font("body").fontSize(sz);
      const h = cell.lines.reduce((a, l) => a + doc.heightOfString(l, { width: inner - 7, lineGap: 1.3 }) + 1.5, 0);
      return { h, asc: h, desc: 0 };
    }
    if (typeof cell === "object" && cell.math) {
      const m = measureMath(doc, parseMath(cell.math), sz);
      return { h: m.asc + m.desc + 2, asc: m.asc, desc: m.desc };
    }
    if (typeof cell === "object" && cell.unit) {
      const h = unitWidth(doc, cell.unit, sz) > inner ? sz + 16 : sz + 4;
      return { h, asc: h, desc: 0 };
    }
    const text = typeof cell === "object" ? (cell.text ?? "") : String(cell);
    doc.font(typeof cell === "object" && cell.bold ? "bold" : "body").fontSize(sz);
    const h = doc.heightOfString(text, { width: inner, lineGap: 1.3 });
    // Greek in a prose cell needs a slightly taller row than the Latin measure
    return { h, asc: h, desc: 0 };
  };

  const drawCell = (cell, cx, cy, w, sz, isHeader) => {
    const inner = w - padX * 2;
    if (cell == null) return;
    if (typeof cell === "object" && cell.lines) {
      let ly = cy;
      doc.font("body").fontSize(sz);
      for (const l of cell.lines) {
        doc.font("body").fontSize(sz).fillColor(COLOR.text).text("·", cx + padX, ly, { width: 7, lineBreak: false });
        doc.font("body").fontSize(sz).fillColor(COLOR.text).text(l, cx + padX + 7, ly, { width: inner - 7, lineGap: 1.3 });
        ly = doc.y + 1.5;
      }
      return;
    }
    if (typeof cell === "object" && cell.math) {
      const m = measureMath(doc, parseMath(cell.math), sz);
      mathText(doc, cell.math, cx + padX + Math.max(0, (inner - m.w) / 2), cy + padY + m.asc, { size: sz });
      return;
    }
    if (typeof cell === "object" && cell.unit) {
      const w2 = unitWidth(doc, cell.unit, sz);
      const bx = cx + padX + Math.max(0, (inner - w2) / 2);
      unitText(doc, cell.unit, bx, cy + sz * 0.92, { size: sz });
      return;
    }
    const text = typeof cell === "object" ? (cell.text ?? "") : String(cell);
    const bold = isHeader || (typeof cell === "object" && cell.bold);
    const centre = isHeader && cell.align === "center";
    if (isHeader) {
      doc
        .font(bold ? "bold" : "body")
        .fontSize(sz)
        .fillColor(COLOR.muted)
        .text(text, cx + padX, cy, { width: inner, lineGap: 1.3, align: centre ? "center" : (cell?.align ?? "left") });
    } else if (bold) {
      doc.font("bold").fontSize(sz).fillColor(COLOR.text).text(text, cx + padX, cy, { width: inner, lineGap: 1.3 });
    } else {
      mixedText(doc, text, cx + padX, cy, { size: sz, width: inner, lineGap: 1.3, align: cell?.align ?? "left" });
    }
  };

  const rowHeight = (row, sz) => Math.max(...row.map((c, i) => cellMetrics(c, widths[i], sz).h)) + padY * 2;
  const headerH = header ? rowHeight(header, size - 0.3) : 0;

  const drawHeader = () => {
    if (!header) return;
    doc.save().rect(x, cy, totalW, headerH).fill(COLOR.wash).restore();
    header.forEach((cell, i) => drawCell(cell, xOf(i), cy + padY, widths[i], size - 0.3, true));
    hr(doc, cy + headerH, { color: COLOR.headRule, width: 0.7, x, w: totalW });
    cy += headerH;
  };

  /** Vertical column rules for one horizontal band [top, top + h]. */
  const columnRules = (top, h) => {
    doc.save().lineWidth(0.4).strokeColor("#e6e9ec");
    for (let i = 0; i <= widths.length; i++) {
      doc.moveTo(xOf(i), top).lineTo(xOf(i), top + h).stroke();
    }
    doc.restore();
  };

  drawHeader();
  columnRules(y, headerH);

  rows.forEach((row, ri) => {
    const h = rowHeight(row, size);
    if (cy + h > bottom) {
      doc.addPage();
      cy = MARGIN.top;
      if (repeatHeader) {
        drawHeader();
        columnRules(cy - headerH, headerH);
      }
    }
    if (zebra && ri % 2 === 1) doc.save().rect(x, cy, totalW, h).fill("#f7f9fb").restore();
    row.forEach((cell, i) => drawCell(cell, xOf(i), cy + padY, widths[i], size, false));
    columnRules(cy, h);
    cy += h;
    hr(doc, cy, { color: COLOR.rule, width: 0.45, x, w: totalW });
  });

  return cy;
}

/* ------------------------------------------------------------------ *
 * Word-style furniture: a hairline box under the head, and a plain footer
 * ------------------------------------------------------------------ */

/** Hairline box used at the top of every page: title, course line, site. */
export function titleBox(doc, y, { lines, size = 8.6 }) {
  const padX = 8;
  const padY = 6;
  const inner = CONTENT_W - padX * 2;
  const measured = lines.map((l, i) => {
    doc.font(i === 0 ? "bold" : "body").fontSize(i === 0 ? size + 1.6 : size);
    return doc.heightOfString(l.text, { width: inner, lineGap: 1.4 });
  });
  const h = measured.reduce((a, b) => a + b, 0) + padY * 2 + (lines.length - 1) * 1.6;

  doc.save().lineWidth(0.6).strokeColor(COLOR.headRule).rect(MARGIN.left, y, CONTENT_W, h).stroke().restore();
  let cy = y + padY;
  lines.forEach((l, i) => {
    doc
      .font(i === 0 ? "bold" : "body")
      .fontSize(i === 0 ? size + 1.6 : size)
      .fillColor(i === 0 ? COLOR.text : COLOR.muted)
      .text(l.text, MARGIN.left + padX, cy, { width: inner, lineGap: 1.4 });
    cy = doc.y + 1.6;
  });
  return y + h;
}

/** Footer: file name on the left, page x of y on the right. */
export function stampFooter(doc, pages) {
  const quotes = doc._meta.quotes ?? [];
  const attribution = doc._meta.attribution ?? DEFAULT_ATTRIBUTION;
  // the sheet's own name, kept short enough to sit beside the page number
  const fileLabel = path.basename(doc._meta.outputPath ?? doc._meta.title ?? "");

  for (let i = 0; i < pages; i++) {
    doc.switchToPage(i);
    const saved = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    const fy = PAGE.height - 46;
    hr(doc, fy - 10, { color: COLOR.rule, width: 0.5 });
    const quote = quotes.length ? quotes[i % quotes.length] : null;
    if (quote) {
      doc
        .font("italic")
        .fontSize(6.9)
        .fillColor(COLOR.muted)
        .text(
          `“${quote}” — ${attribution}`,
          MARGIN.left,
          fy - 6,
          { width: CONTENT_W - 90, lineGap: 1.2, lineBreak: false }
        );
    } else {
      doc
        .font("body")
        .fontSize(6.8)
        .fillColor(COLOR.muted)
        .text(fileLabel, MARGIN.left, fy - 5, { width: CONTENT_W - 90, lineBreak: false });
    }
    doc
      .font("body")
      .fontSize(6.8)
      .fillColor(COLOR.muted)
      .text(`Page ${i + 1} of ${pages}`, MARGIN.left + CONTENT_W - 70, fy - 5, { width: 70, align: "right", lineBreak: false });
    doc.page.margins.bottom = saved;
  }
}

/* ------------------------------------------------------------------ *
 * Two-column flow
 * ------------------------------------------------------------------ */

/**
 * Flow blocks of text into two columns. Each block is
 * `{ type: 'heading' | 'para' | 'bullets' | 'numbers', ... }`.
 * Blocks are placed whole; the split happens at a block boundary.
 */
export function twoColumns(doc, blocks, y, { colW = (CONTENT_W - 22) / 2, gutter = 22, bottom = CONTENT_BOTTOM, size = 8.5, render } = {}) {
  const heightOf = (block, w) => {
    if (render) return render.measure(block, w);
    return 30;
  };
  const draw = (block, x, cy, w) => {
    if (render) return render.draw(block, x, cy, w);
    return cy;
  };

  const col1 = [];
  const col2 = [];
  let used = 0;
  const budget = bottom - y;
  let overflow = false;
  for (const b of blocks) {
    const h = heightOf(b, colW);
    if (!overflow && used + h <= budget) {
      col1.push(b);
      used += h;
    } else {
      overflow = true;
      col2.push(b);
    }
  }

  let cy = y;
  for (const b of col1) cy = draw(b, MARGIN.left, cy, colW);
  const used2 = col2.reduce((a, b) => a + heightOf(b, colW), 0);

  if (col2.length && y + used2 > bottom) return { overflow: true, col2 };

  let cy2 = y;
  for (const b of col2) cy2 = draw(b, MARGIN.left + colW + gutter, cy2, colW);
  return { overflow: false };
}

/**
 * Lay a list out in two columns on a single page: fill column one until it
 * reaches `bottom`, then continue in column two. Both columns start at `y`.
 * Returns the deepest y reached, so the next block can follow the longer column.
 */
export function twoColumnRun(doc, items, y, { colW, gutter = 18, bottom = CONTENT_BOTTOM, measure, draw, gap = 4 } = {}) {
  const budget = bottom - y;
  const runHeight = list => list.reduce((a, it) => a + measure(it, colW) + gap, 0);

  // Balance the two columns: choose the earliest split where both halves fit.
  let split = items.length;
  for (let i = 1; i <= items.length; i++) {
    if (runHeight(items.slice(0, i)) <= budget && runHeight(items.slice(i)) <= budget) {
      split = i;
      break;
    }
    split = i;
  }
  const columns = [items.slice(0, split), items.slice(split)];

  let deepest = y;
  columns.forEach((column, ci) => {
    let cy = y;
    const x = MARGIN.left + ci * (colW + gutter);
    for (const item of column) {
      draw(item, x, cy, colW);
      cy += measure(item, colW) + gap;
    }
    deepest = Math.max(deepest, cy - gap);
  });
  return deepest;
}

/* ------------------------------------------------------------------ *
 * Frame: running head + footer, stamped once all pages exist
 * ------------------------------------------------------------------ */

export function stampPages(doc) {
  const range = doc.bufferedPageRange();
  const total = range.count;
  const quotes = doc._meta.quotes ?? [];

  const attribution = doc._meta.attribution ?? DEFAULT_ATTRIBUTION;

  for (let i = 0; i < total; i++) {
    doc.switchToPage(range.start + i);
    // Footer/header text sits outside the normal text box; without lifting the
    // bottom margin, PDFKit would treat those draws as overflow and add a page.
    const saved = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    const pageNo = i + 1;

    // running head (skipped when the document draws its own title box)
    if (!doc._meta.noHead) {
    doc
      .font("bold")
      .fontSize(7)
      .fillColor(COLOR.text)
      .text(doc._meta.title, MARGIN.left, 40, { width: CONTENT_W - 60, characterSpacing: 0.2, lineBreak: false });
    doc
      .font("bold")
      .fontSize(7)
      .fillColor(COLOR.accent)
      .text("ibmc.pk", MARGIN.left, 40, { width: CONTENT_W, align: "right", lineBreak: false });
    hr(doc, 53, { color: COLOR.accent, width: 0.8 });
    }

    // footer
    const fy = PAGE.height - 44;
    doc.save().moveTo(MARGIN.left, fy - 12).lineTo(MARGIN.left + CONTENT_W, fy - 12).lineWidth(0.45).strokeColor(COLOR.rule).stroke().restore();

    const quote = quotes.length ? quotes[(pageNo - 1) % quotes.length] : null;
    if (quote) {
      doc
        .font("italic")
        .fontSize(6.9)
        .fillColor(COLOR.muted)
        .text(`“${quote}” — ${attribution}`, MARGIN.left, fy - 6, { width: CONTENT_W - 80, lineGap: 1.2, lineBreak: false });
    }
    doc
      .font("bold")
      .fontSize(7.4)
      .fillColor(COLOR.accent)
      .text(`${pageNo} / ${total}`, MARGIN.left, fy - 6, { width: CONTENT_W, align: "right", lineBreak: false });

    doc.page.margins.bottom = saved;
    doc.font("body").fontSize(8.8).fillColor(COLOR.text);
  }
}

export function finish(doc, outPath) {
  // documents that draw their own head/footer set `customChrome`
  if (!doc._meta.customChrome) stampPages(doc);
  doc.end();
  return outPath;
}
