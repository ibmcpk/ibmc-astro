/**
 * Shared layout toolkit for the IBMC printable resources.
 *
 * Everything is drawn by hand on an A4 canvas: a running head, a hairline rule,
 * a footer with a quote on the left and the page number on the right. The look
 * is meant to be an ordinary academic worksheet, not a poster — one accent
 * colour, hairlines, and PT Sans throughout.
 */
import PDFDocument from "pdfkit";
import { fileURLToPath } from "node:url";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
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

const SERIF_FALLBACK = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";

const SYMBOLS = {
  rho: "ρ",
  lambda: "λ",
  mu: "μ",
  Delta: "Δ",
  Omega: "Ω",
  pi: "π",
  times: "×",
  cdot: "·",
  div: "÷",
  deg: "°",
  le: "≤",
  ge: "≥",
  pm: "±",
  approx: "≈",
  minus: "−",
  emdash: "—",
  endash: "–",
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
export function createDoc({ title, subject, keywords, quotes }) {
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
  doc.registerFont("fallback", SERIF_FALLBACK);

  doc._meta = { title, quotes: quotes ?? [] };
  doc._pageStart = true;
  doc.font("body").fontSize(8.8).fillColor(COLOR.text);
  return doc;
}

/* ------------------------------------------------------------------ *
 * Inline maths
 *
 * Source syntax:  _x  subscript      ^2  superscript      \rho  symbol
 * Latin letters are set in italic, digits and operators upright.
 * ------------------------------------------------------------------ */

const MATH_RE = /\\[a-zA-Z]+|[_^]\{[^}]*\}|\s+|./gu;

function classify(ch) {
  if (/[A-Za-z]/.test(ch)) return "var";
  if (/[\u0370-\u03ff\u2200-\u22ff]/.test(ch)) return "var";
  return "op";
}

export function parseMath(src) {
  const runs = [];
  const push = (text, kind, shift = null) => {
    if (!text) return;
    const last = runs[runs.length - 1];
    if (last && last.kind === kind && last.shift === shift) last.text += text;
    else runs.push({ text, kind, shift });
  };

  let m;
  while ((m = MATH_RE.exec(src))) {
    const tok = m[0];
    if (tok.startsWith("\\") && SYMBOLS[tok.slice(1)]) {
      push(SYMBOLS[tok.slice(1)], "var");
    } else if (tok.startsWith("\\")) {
      push(tok.slice(1), "op");
    } else if (/^[_^]\{/.test(tok)) {
      push(tok.slice(2, -1), classify(tok.slice(2, -1)[0]) === "var" ? "var" : "op", tok[0] === "_" ? "sub" : "sup");
    } else if (tok === " ") {
      push(" ", "op");
    } else {
      push(tok, classify(tok));
    }
  }
  return runs;
}

const SHIFT_SIZE = 0.72;

function runFont(doc, kind, bold) {
  doc.font(kind === "var" ? (bold ? "bolditalic" : "italic") : bold ? "bold" : "body");
}

/** Total width of an inline maths string at `size`. */
export function mathWidth(doc, src, size = 8.8) {
  let w = 0;
  for (const run of parseMath(src)) {
    const s = run.shift ? size * SHIFT_SIZE : size;
    runFont(doc, run.kind, false);
    doc.fontSize(s);
    w += doc.widthOfString(run.text, { characterSpacing: 0 });
  }
  return w;
}

/** ρ, λ and ν are absent from PT Sans: borrow the DejaVu glyphs, sheared. */
const FALLBACK_GLYPHS = new Set(["ρ", "λ", "ν"]);

function drawFallbackGlyph(doc, ch, x, baseline, size, color) {
  doc.save();
  doc.transform(1, 0, -0.18, 1, 0.18 * baseline, 0);
  doc.font("fallback").fontSize(size).fillColor(color).text(ch, x, baseline, { lineBreak: false, baseline: "alphabetic" });
  doc.restore();
  doc.font("fallback").fontSize(size).fillColor(color);
  const w = doc.widthOfString(ch);
  doc.font("body").fontSize(size);
  return w;
}

/**
 * Draw inline maths with `baseline` as the text baseline.
 * Letters are italic, digits and operators upright, and sub/superscripts are
 * drawn at 72% size nudged off the baseline.
 */
export function mathText(doc, src, x, baseline, { size = 8.8, color = COLOR.text } = {}) {
  let cx = x;
  for (const run of parseMath(src)) {
    const s = run.shift ? size * SHIFT_SIZE : size;
    const y = baseline + (run.shift === "sup" ? -size * 0.34 : run.shift === "sub" ? size * 0.18 : 0);
    if (/[\u0370-\u03ff]/.test(run.text) && Array.from(run.text).some(c => FALLBACK_GLYPHS.has(c))) {
      for (const ch of run.text) {
        if (FALLBACK_GLYPHS.has(ch)) {
          cx += drawFallbackGlyph(doc, ch, cx, y, s, color);
        } else {
          doc.font(s === size ? "body" : "body").fontSize(s).fillColor(color).text(ch, cx, y, { lineBreak: false, baseline: "alphabetic" });
          cx += doc.widthOfString(ch);
        }
      }
      continue;
    }
    runFont(doc, run.kind, false);
    doc.fontSize(s).fillColor(color).text(run.text, cx, y, { lineBreak: false, baseline: "alphabetic" });
    cx += doc.widthOfString(run.text);
  }
  doc.font("body").fontSize(size);
  return cx - x;
}

/** Height of one line of text at `size`. */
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
 * Draw a table with automatic pagination and a repeated header.
 *
 * A cell may be a string, or `{ math }`, `{ unit }`, `{ bold }` or
 * `{ lines: [...] }`. Returns the y position after the last row.
 */
export function table(doc, { x = MARGIN.left, y, cols, header, rows, size = 8, padY = 4, padX = 7, zebra = true, bottom = CONTENT_BOTTOM, repeatHeader = true }) {
  const widths = cols.map(c => (typeof c === "number" ? c : c.w));
  const totalW = widthOf(widths);
  const xOf = (i) => x + widthOf(widths.slice(0, i));
  let cy = y;

  const cellH = (cell, w, sz) => {
    const inner = w - padX * 2;
    if (cell == null) return sz + 2;
    if (typeof cell === "object" && cell.lines) {
      doc.font("body").fontSize(sz);
      return cell.lines.reduce((h, l) => h + doc.heightOfString(l, { width: inner - 7, lineGap: 1.3 }) + 1.5, 0);
    }
    if (typeof cell === "object" && cell.math) return Math.max(sz + 4, mathWidth(doc, cell.math, sz) > inner - 2 ? sz + 14 : sz + 4);
    if (typeof cell === "object" && cell.unit) return mathWidth(doc, cell.unit, sz) > inner ? sz + 16 : sz + 4;
    const text = typeof cell === "object" ? (cell.text ?? "") : String(cell);
    doc.font(typeof cell === "object" && cell.bold ? "bold" : "body").fontSize(sz);
    return doc.heightOfString(text, { width: inner, lineGap: 1.3 });
  };

  const drawCell = (cell, cx, cy, w, sz, isHeader) => {
    const inner = w - padX * 2;
    const center = (typeof cell === "object" && (cell.math || cell.unit)) || (isHeader && cell.align === "center");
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
      const w2 = mathWidth(doc, cell.math, sz);
      const bx = cx + padX + Math.max(0, (inner - w2) / 2);
      mathText(doc, cell.math, bx, cy + sz * 0.92, { size: sz });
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
    doc
      .font(bold ? "bold" : "body")
      .fontSize(sz)
      .fillColor(isHeader ? COLOR.muted : COLOR.text)
      .text(text, cx + padX, cy, { width: inner, lineGap: 1.3, align: center ? "center" : (cell?.align ?? "left") });
  };

  const headerH = header ? Math.max(...header.map((c, i) => cellH(c, widths[i], size - 0.3))) + padY * 2 : 0;

  const drawHeader = () => {
    if (!header) return;
    doc.save().rect(x, cy, totalW, headerH).fill(COLOR.wash).restore();
    header.forEach((cell, i) => drawCell(cell, xOf(i), cy + padY, widths[i], size - 0.3, true));
    hr(doc, cy + headerH, { color: COLOR.headRule, width: 0.7, x, w: totalW });
    cy += headerH;
  };

  drawHeader();

  rows.forEach((row, ri) => {
    const h = Math.max(...row.map((c, i) => cellH(c, widths[i], size))) + padY * 2;
    if (cy + h > bottom) {
      doc.addPage();
      cy = MARGIN.top;
      if (repeatHeader) drawHeader();
    }
    if (zebra && ri % 2 === 1) doc.save().rect(x, cy, totalW, h).fill("#f7f9fb").restore();
    row.forEach((cell, i) => drawCell(cell, xOf(i), cy + padY, widths[i], size, false));
    cy += h;
    hr(doc, cy, { color: COLOR.rule, width: 0.45, x, w: totalW });
  });

  doc.save().lineWidth(0.4).strokeColor("#e6e9ec");
  for (let i = 0; i <= widths.length; i++) {
    doc.moveTo(xOf(i) === x ? x : xOf(i), y).lineTo(xOf(i) === x ? x : xOf(i), cy).stroke();
  }
  doc.restore();

  return cy;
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

  for (let i = 0; i < total; i++) {
    doc.switchToPage(range.start + i);
    // Footer/header text sits outside the normal text box; without lifting the
    // bottom margin, PDFKit would treat those draws as overflow and add a page.
    const saved = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    const pageNo = i + 1;

    // running head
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

    // footer
    const fy = PAGE.height - 44;
    doc.save().moveTo(MARGIN.left, fy - 12).lineTo(MARGIN.left + CONTENT_W, fy - 12).lineWidth(0.45).strokeColor(COLOR.rule).stroke().restore();

    const quote = quotes.length ? quotes[(pageNo - 1) % quotes.length] : null;
    if (quote) {
      doc
        .font("italic")
        .fontSize(6.9)
        .fillColor(COLOR.muted)
        .text(`“${quote}” — S. Hakim Murad`, MARGIN.left, fy - 6, { width: CONTENT_W - 80, lineGap: 1.2, lineBreak: false });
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
  stampPages(doc);
  doc.end();
  return outPath;
}
