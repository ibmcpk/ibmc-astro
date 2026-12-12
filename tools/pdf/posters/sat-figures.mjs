/**
 * The figures on the SAT reference sheet, redrawn.
 *
 * The sheet's own drawings are the argument: a student who has seen the shapes
 * recognises the question that refers to them. Each figure is drawn inside a
 * box `(x, y, w, h)` from one working size `s = min(w, h)`, so a cell can be
 * any shape without the geometry going flat; the hidden edges of the solids are
 * dashed exactly as the sheet dashes them, and every label is placed by hand
 * from the same measurement so nothing collides.
 *
 * All of it is redrawn rather than scanned: the file stays small, the lines
 * stay hairline at any print size, and the labels can be set in the poster's
 * own faces.
 */
import { GREY } from "./kit.mjs";

const INK = GREY.ink;
const THIN = 0.9;

/* primitives ------------------------------------------------------- */

function line(doc, x1, y1, x2, y2, { dash = null, weight = THIN, color = INK } = {}) {
  doc.save().lineWidth(weight).strokeColor(color);
  if (dash) doc.dash(dash, { space: 2 });
  doc.moveTo(x1, y1).lineTo(x2, y2).stroke();
  doc.undash();
  doc.restore();
}

function poly(doc, pts, { close = true, weight = THIN, color = INK } = {}) {
  doc.save().lineWidth(weight).strokeColor(color);
  doc.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) doc.lineTo(pts[i][0], pts[i][1]);
  if (close) doc.closePath();
  doc.stroke();
  doc.restore();
}

function ellipse(doc, cx, cy, rx, ry, { weight = THIN } = {}) {
  doc.save().lineWidth(weight).strokeColor(INK).ellipse(cx, cy, rx, ry).stroke().restore();
}

/** The little square that means "90°". `sx`, `sy` point into the angle. */
function rightAngle(doc, x, y, sx, sy, size = 5) {
  doc.save().lineWidth(0.55).strokeColor(GREY.body);
  doc.moveTo(x + sx * size, y).lineTo(x + sx * size, y + sy * size).lineTo(x, y + sy * size).stroke();
  doc.restore();
}

/** A measured segment with a dot at its inner end (a radius, a height). */
function marked(doc, x1, y1, x2, y2, { dash = null, weight = THIN } = {}) {
  line(doc, x1, y1, x2, y2, { dash, weight });
  doc.save().fillColor(INK).circle(x1, y1, 1.4).fill().restore();
}

/** Italic maths label, centred on (cx, cy). */
function label(doc, t, cx, cy, { size = 6.8, align = "center", italic = true } = {}) {
  doc.font(italic ? "mathitalic" : "math").fontSize(size).fillColor(INK);
  const w = doc.widthOfString(t);
  const left = align === "center" ? cx - w / 2 : align === "right" ? cx - w : cx;
  doc.text(t, left, cy, { lineBreak: false, baseline: "alphabetic" });
}

/* plane figures ---------------------------------------------------- */

export function figCircle(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const cx = x + w / 2;
  const cy = y + h / 2 + 2;
  const r = s / 2 - 7;
  doc.save().lineWidth(THIN).strokeColor(INK).circle(cx, cy, r).stroke().restore();
  marked(doc, cx, cy, cx + r, cy);
  label(doc, "r", cx + r * 0.62, cy - 4);
}

export function figRectangle(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const rw = Math.min(w - 22, s * 1.5);
  const rh = Math.min(h - 20, s * 0.66);
  const ox = x + (w - rw) / 2;
  const oy = y + (h - rh) / 2 + 3;
  doc.save().lineWidth(THIN).strokeColor(INK).rect(ox, oy, rw, rh).stroke().restore();
  label(doc, "ℓ", ox + rw / 2, oy - 4);
  label(doc, "w", ox + rw + 8, oy + rh / 2 + 3);
}

export function figTriangle(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const bw = Math.min(w - 18, s * 1.5);
  const th = Math.min(h - 18, s * 0.92);
  const bx = x + (w - bw) / 2;
  const base = y + (h - th) / 2 + th;
  const apx = bx + bw / 2;
  const apy = base - th;
  poly(doc, [
    [bx, base],
    [apx, apy],
    [bx + bw, base],
  ]);
  line(doc, apx, apy, apx, base, { dash: [1.8, 1.8], weight: 0.6 });
  rightAngle(doc, apx, base, 1, -1, 4);
  label(doc, "h", apx + 6, apy + th / 2 + 2);
  label(doc, "b", bx + bw / 2, base + 9);
}

export function figRightTriangle(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const legA = Math.min(w - 20, s * 1.25); // horizontal
  const legB = Math.min(h - 16, s * 0.86); // vertical
  const ox = x + (w - legA) / 2;
  const base = y + (h - legB) / 2 + legB;
  poly(doc, [
    [ox, base - legB],
    [ox, base],
    [ox + legA, base],
  ]);
  rightAngle(doc, ox, base, 1, -1, 4.5);
  label(doc, "b", ox - 6, base - legB / 2 + 2, { align: "right" });
  label(doc, "a", ox + legA / 2, base + 9);
  label(doc, "c", ox + legA / 2 + 4, base - legB / 2 - 3);
}

export function fig306090(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const base = Math.min(w - 14, s * 1.3);
  const height = Math.min(h - 16, s * 0.8);
  const bx = x + (w - base) / 2;
  const bY = y + (h - height) / 2 + height;
  const rx = bx + base;
  const apY = bY - height;
  poly(doc, [
    [bx, bY],
    [rx, apY],
    [rx, bY],
  ]);
  rightAngle(doc, rx, bY, -1, -1, 4);
  label(doc, "30°", bx + 1, bY + 11, { size: 6.2, align: "left", italic: false });
  label(doc, "60°", rx + 3, apY + 5, { size: 6.2, align: "left", italic: false });
  const nx = -height / Math.hypot(base, height);
  const ny = -base / Math.hypot(base, height);
  label(doc, "2x", bx + base * 0.5 + nx * 10, bY - height * 0.5 + ny * 10 - 2);
  label(doc, "x", rx + 5, apY + height / 2 + 2, { align: "left" });
  label(doc, "x√3", bx + base * 0.52, bY + 9);
}

export function fig454590(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const leg = Math.min(w - 14, h - 12, s * 0.82);
  const ox = x + (w - leg) / 2;
  const base = y + (h - leg) / 2 + leg;
  poly(doc, [
    [ox, base - leg],
    [ox, base],
    [ox + leg, base],
  ]);
  rightAngle(doc, ox, base, 1, -1, 4);
  label(doc, "45°", ox - 3, base - leg + 5, { size: 6.2, align: "right", italic: false });
  label(doc, "45°", ox + leg + 3, base + 2, { size: 6.2, align: "left", italic: false });
  label(doc, "s", ox - 5, base - leg / 2, { align: "right" });
  label(doc, "s", ox + leg / 2, base + 10);
  label(doc, "s√2", ox + leg / 2 + 9, base - leg / 2 - 8);
}

/* solids ----------------------------------------------------------- */

export function figCuboid(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const bw = Math.min(w - 24, s * 1.1);
  const bh = Math.min(h - 18, s * 0.62);
  const d = 7;
  const ox = x + (w - bw - d) / 2;
  const oy = y + (h - bh - d) / 2;
  const fx = ox;
  const fy = oy + d;
  doc.save().lineWidth(THIN).strokeColor(INK).rect(fx, fy, bw, bh).stroke().restore();
  line(doc, fx + d, fy - d, fx + bw + d, fy - d);
  line(doc, fx + bw + d, fy - d, fx + bw + d, fy - d + bh);
  line(doc, fx + bw, fy, fx + bw + d, fy - d);
  line(doc, fx + bw, fy + bh, fx + bw + d, fy + bh - d);
  line(doc, fx + bw + d, fy - d + bh, fx + bw, fy + bh);
  line(doc, fx, fy, fx + d, fy - d, { dash: [1.8, 1.8], weight: 0.6, color: GREY.soft });
  line(doc, fx, fy + bh, fx + d, fy + bh - d, { dash: [1.8, 1.8], weight: 0.6, color: GREY.soft });
  line(doc, fx + d, fy - d, fx + d, fy - d + bh, { dash: [1.8, 1.8], weight: 0.6, color: GREY.soft });
  label(doc, "ℓ", fx + bw / 2, fy + bh + 9);
  label(doc, "w", fx + bw + d + 8, fy + bh - d + 7, { align: "left" });
  label(doc, "h", fx + bw + d + 8, fy - d + 8, { align: "left" });
}

export function figCylinder(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const rx = Math.min(w / 2 - 12, s * 0.5);
  const ry = Math.max(3.5, rx * 0.22);
  const bodyH = Math.min(h - 22, s * 0.82);
  const cx = x + w / 2;
  const top = y + (h - bodyH) / 2;
  const bottom = top + bodyH;
  ellipse(doc, cx, top, rx, ry);
  // the front half of the base is solid, the back half hidden
  doc.save().lineWidth(THIN).strokeColor(INK);
  doc.moveTo(cx - rx, top).lineTo(cx - rx, bottom).stroke();
  doc.moveTo(cx + rx, top).lineTo(cx + rx, bottom).stroke();
  doc.restore();
  doc.save().lineWidth(THIN).strokeColor(INK);
  doc.path(
    `M ${cx - rx} ${bottom} A ${rx} ${ry} 0 0 0 ${cx + rx} ${bottom}`
  ).stroke();
  doc.restore();
  line(doc, cx - rx, bottom, cx + rx, bottom, { dash: [1.8, 1.8], weight: 0.55, color: GREY.soft });
  marked(doc, cx, top, cx + rx, top);
  label(doc, "r", cx + rx * 0.55, top - 4);
  label(doc, "h", cx + rx + 5, top + bodyH / 2 + 2, { align: "left" });
}

export function figSphere(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const r = Math.min(w / 2 - 6, s * 0.62);
  const cx = x + w / 2;
  const cy = y + h / 2;
  doc.save().lineWidth(THIN).strokeColor(INK).circle(cx, cy, r).stroke().restore();
  // the equator: solid in front, dotted behind
  doc.save().lineWidth(0.55).strokeColor(GREY.soft).dash(1.6, { space: 2 });
  doc.path(`M ${cx - r} ${cy} A ${r} ${r * 0.3} 0 0 1 ${cx + r} ${cy}`).stroke();
  doc.undash();
  doc.restore();
  doc.save().lineWidth(0.8).strokeColor(INK);
  doc.path(`M ${cx - r} ${cy} A ${r} ${r * 0.3} 0 0 0 ${cx + r} ${cy}`).stroke();
  doc.restore();
  marked(doc, cx, cy, cx + r * 0.7, cy);
  label(doc, "r", cx + r * 0.35, cy - 6);
}

export function figCone(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const rx = Math.min(w / 2 - 14, s * 0.46);
  const bodyH = Math.min(h - 20, s * 0.82);
  const cx = x + w / 2;
  const apexY = y + (h - bodyH) / 2;
  const baseY = apexY + bodyH;
  line(doc, cx - rx, baseY, cx, apexY);
  line(doc, cx + rx, baseY, cx, apexY);
  doc.save().lineWidth(THIN).strokeColor(INK);
  doc.path(`M ${cx - rx} ${baseY} A ${rx} 4.5 0 0 0 ${cx + rx} ${baseY}`).stroke();
  doc.restore();
  line(doc, cx, apexY, cx, baseY, { dash: [1.8, 1.8], weight: 0.6 });
  rightAngle(doc, cx, baseY, -1, -1, 4);
  marked(doc, cx, baseY, cx + rx, baseY);
  label(doc, "h", cx - 5, apexY + bodyH / 2, { align: "right" });
  label(doc, "r", cx + rx * 0.55, baseY - 9);
}

export function figPyramid(doc, x, y, w, h) {
  const s = Math.min(w, h);
  const hw = Math.min(w / 2 - 20, s * 0.42);
  const d = 7;
  const bodyH = Math.min(h - 22, s * 0.8);
  const cx = x + w / 2 - d / 2;
  const apexY = y + (h - bodyH) / 2;
  const baseY = apexY + bodyH;
  const bl = cx - hw;
  const br = cx + hw;
  // base, seen in perspective
  poly(doc, [
    [bl, baseY],
    [br, baseY],
    [br + d, baseY - d],
    [bl + d, baseY - d],
  ]);
  const tipX = cx + d;
  line(doc, bl, baseY, tipX, apexY);
  line(doc, br, baseY, tipX, apexY);
  line(doc, bl + d, baseY - d, tipX, apexY);
  line(doc, br + d, baseY - d, tipX, apexY);
  line(doc, br + d, baseY - d, tipX, baseY, { dash: [1.8, 1.8], weight: 0.55, color: GREY.soft });
  line(doc, tipX, apexY, tipX, baseY, { dash: [1.8, 1.8], weight: 0.6 });
  rightAngle(doc, tipX, baseY, -1, -1, 4);
  label(doc, "h", tipX - 5, apexY + bodyH / 2, { align: "right" });
  label(doc, "ℓ", cx - hw / 2, baseY + 9);
  label(doc, "w", br + d + 6, baseY - d - 2, { align: "left" });
}
