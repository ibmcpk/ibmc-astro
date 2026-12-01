/**
 * The nine CLP (GHS) hazard pictograms, drawn as vectors.
 *
 * These are original drawings of the standard pictogram designs — a white
 * diamond with a red border and a black symbol — not copies of any image file.
 * The symbol shapes follow the harmonised CLP designs in Regulation (EC)
 * No 1272/2008, Annex V.
 *
 * Each symbol function receives (doc, cx, cy, s) where the drawing area is a
 * square of half-width `s` centred on (cx, cy), and coordinates are expressed
 * as multiples of `s` (so -1..1 spans the square).
 */

const RED = "#d8232a";
const BLACK = "#111111";
const WHITE = "#ffffff";

/** Build a path from a list of [x, y] points, using quadratic smoothing. */
function smoothPath(doc, pts, close = true) {
  doc.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    doc.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  }
  const last = pts[pts.length - 1];
  doc.lineTo(last[0], last[1]);
  if (close) doc.closePath();
}

/** Map unit-square points to the page. */
function mapper(cx, cy, s) {
  return (pts) => pts.map(([u, v]) => [cx + u * s, cy + v * s]);
}

const SYMBOLS = {
  /** GHS01 — explosive: a bursting ball */
  explosive(doc, cx, cy, s) {
    doc.save();
    doc.circle(cx, cy, s * 0.34).fill(BLACK);
    doc.lineWidth(s * 0.11).strokeColor(BLACK).lineCap("butt");
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16;
      const r0 = s * 0.62;
      const r1 = i % 2 ? s * 0.8 : s * 0.98;
      doc
        .moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0)
        .lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1)
        .stroke();
    }
    for (let i = 0; i < 4; i++) {
      const ang = Math.PI / 4 + (Math.PI * 2 * i) / 4;
      doc.circle(cx + Math.cos(ang) * s * 0.72, cy + Math.sin(ang) * s * 0.72, s * 0.058).fill(BLACK);
    }
    doc.restore();
  },

  /** GHS02 — flammable: a flame with one inner curl */
  flame(doc, cx, cy, s) {
    const P = mapper(cx, cy, s);
    doc.save();
    // outer flame outline (clockwise from the tip)
    const outer = P([
      [0.02, -0.98],
      [0.3, -0.68],
      [0.44, -0.4],
      [0.62, -0.18],
      [0.74, 0.14],
      [0.66, 0.46],
      [0.42, 0.68],
      [0.06, 0.76],
      [-0.34, 0.72],
      [-0.62, 0.46],
      [-0.68, 0.12],
      [-0.6, -0.18],
      [-0.4, -0.4],
      [-0.26, -0.56],
      [-0.16, -0.34],
      [-0.02, -0.2],
      [0.08, -0.36],
      [0.12, -0.62],
      [0.08, -0.82],
    ]);
    smoothPath(doc, outer);
    doc.fill(BLACK);
    doc.restore();
  },

  /** GHS03 — oxidising: a flame rising from a circle */
  flameCircle(doc, cx, cy, s) {
    const X = (u) => cx + u * s;
    const Y = (v) => cy + v * s;
    doc.save();

    // the ring the flame rises from
    doc.save().lineWidth(s * 0.17).strokeColor(BLACK);
    doc.circle(X(0), Y(0.52), s * 0.44).stroke();
    doc.restore();

    // flame
    doc.moveTo(X(0.02), Y(-0.94));
    doc.bezierCurveTo(X(0.34), Y(-0.56), X(0.5), Y(-0.3), X(0.5), Y(-0.04));
    doc.bezierCurveTo(X(0.5), Y(0.2), X(0.3), Y(0.34), X(0), Y(0.34));
    doc.bezierCurveTo(X(-0.3), Y(0.34), X(-0.5), Y(0.2), X(-0.5), Y(-0.04));
    doc.bezierCurveTo(X(-0.5), Y(-0.34), X(-0.3), Y(-0.52), X(-0.2), Y(-0.68));
    doc.bezierCurveTo(X(-0.12), Y(-0.54), X(-0.02), Y(-0.46), X(0), Y(-0.3));
    doc.bezierCurveTo(X(0.06), Y(-0.5), X(0.1), Y(-0.72), X(0.02), Y(-0.94));
    doc.closePath().fill(BLACK);
    doc.restore();
  },

  /** GHS04 — gas under pressure: a cylinder */
  gasCylinder(doc, cx, cy, s) {
    doc.save();
    const w = s * 0.6;
    const top = cy - s * 0.92;
    const bottom = cy + s * 0.98;
    // body
    doc.roundedRect(cx - w / 2, top + (bottom - top) * 0.18, w, (bottom - top) * 0.82, w * 0.42).fill(BLACK);
    // neck
    doc.rect(cx - w * 0.2, top + (bottom - top) * 0.06, w * 0.4, (bottom - top) * 0.16).fill(BLACK);
    // valve collar
    doc.roundedRect(cx - w * 0.36, top, w * 0.72, (bottom - top) * 0.075, w * 0.1).fill(BLACK);
    doc.restore();
  },

  /** GHS05 — corrosive: attacks a surface (left) and skin (right) */
  corrosive(doc, cx, cy, s) {
    const X = (u) => cx + u * s;
    const Y = (v) => cy + v * s;
    doc.save();

    /* ---------- left: tube pouring on to a slab with a corroded notch */
    doc.save();
    doc.translate(X(-0.62), Y(-0.9));
    doc.rotate(26, { origin: [0, 0] });
    doc.roundedRect(0, 0, s * 0.2, s * 0.52, s * 0.05).fill(BLACK);
    doc.restore();
    doc.circle(X(-0.42), Y(-0.2), s * 0.055).fill(BLACK);
    doc.circle(X(-0.4), Y(0.0), s * 0.045).fill(BLACK);

    doc.moveTo(X(-0.98), Y(0.4)).lineTo(X(-0.68), Y(0.4));
    doc.quadraticCurveTo(X(-0.52), Y(0.8), X(-0.34), Y(0.4));
    doc.lineTo(X(-0.02), Y(0.4)).lineTo(X(-0.02), Y(0.66)).lineTo(X(-0.98), Y(0.66));
    doc.closePath().fill(BLACK);

    /* ---------- right: tube dripping on to a hand with an eaten finger */
    doc.save();
    doc.translate(X(0.36), Y(-0.94));
    doc.rotate(-14, { origin: [0, 0] });
    doc.roundedRect(0, 0, s * 0.2, s * 0.44, s * 0.05).fill(BLACK);
    doc.restore();
    doc.circle(X(0.36), Y(-0.36), s * 0.055).fill(BLACK);
    doc.circle(X(0.35), Y(-0.16), s * 0.045).fill(BLACK);

    // palm
    doc.roundedRect(X(0.08), Y(0.42), s * 0.84, s * 0.42, s * 0.08).fill(BLACK);
    // fingers
    for (const [dx, top] of [
      [0.16, 0.06],
      [0.36, -0.06],
      [0.56, 0.1],
    ]) {
      doc.roundedRect(X(dx), Y(top), s * 0.13, Y(0.44) - Y(top), s * 0.06).fill(BLACK);
    }
    // thumb at the near side
    doc.roundedRect(X(0.78), Y(0.3), s * 0.16, s * 0.22, s * 0.07).fill(BLACK);
    // the corroded bite out of the top edge of the palm
    doc.circle(X(0.3), Y(0.46), s * 0.13).fill(WHITE);
    doc.restore();
  },

  /** GHS06 — acute toxicity: skull and crossbones */
  skull(doc, cx, cy, s) {
    doc.save();
    // crossbones first so the skull sits on top
    const bone = (ax, ay, bx, by) => {
      doc.save().lineWidth(s * 0.17).strokeColor(BLACK).lineCap("round");
      doc.moveTo(ax, ay).lineTo(bx, by).stroke();
      doc.circle(ax, ay, s * 0.11).fill(BLACK);
      doc.circle(bx, by, s * 0.11).fill(BLACK);
      doc.restore();
    };
    bone(cx - s * 0.86, cy + s * 0.42, cx + s * 0.86, cy + s * 0.82);
    bone(cx + s * 0.86, cy + s * 0.42, cx - s * 0.86, cy + s * 0.82);

    const hy = cy - s * 0.26;
    const r = s * 0.58;
    doc.circle(cx, hy, r).fill(BLACK);
    doc.rect(cx - r * 0.52, hy + r * 0.3, r * 1.04, r * 0.52).fill(BLACK);
    // teeth gaps
    doc.rect(cx - r * 0.14, hy + r * 0.42, r * 0.07, r * 0.36).fill(WHITE);
    doc.rect(cx + r * 0.07, hy + r * 0.42, r * 0.07, r * 0.36).fill(WHITE);
    // eyes
    doc.circle(cx - r * 0.38, hy - r * 0.06, r * 0.26).fill(WHITE);
    doc.circle(cx + r * 0.38, hy - r * 0.06, r * 0.26).fill(WHITE);
    // nose
    doc.moveTo(cx, hy + r * 0.1).lineTo(cx - r * 0.1, hy + r * 0.34).lineTo(cx + r * 0.1, hy + r * 0.34).closePath().fill(WHITE);
    doc.restore();
  },

  /** GHS07 — exclamation mark */
  exclamation(doc, cx, cy, s) {
    doc.save();
    doc.roundedRect(cx - s * 0.13, cy - s * 0.96, s * 0.26, s * 1.2, s * 0.13).fill(BLACK);
    doc.circle(cx, cy + s * 0.6, s * 0.15).fill(BLACK);
    doc.restore();
  },

  /** GHS08 — serious health hazard: burst over a torso */
  health(doc, cx, cy, s) {
    doc.save();
    // head + shoulders
    doc.circle(cx, cy + s * 0.36, s * 0.17).fill(BLACK);
    doc
      .moveTo(cx - s * 0.72, cy + s * 1.0)
      .lineTo(cx - s * 0.46, cy + s * 0.66)
      .lineTo(cx + s * 0.46, cy + s * 0.66)
      .lineTo(cx + s * 0.72, cy + s * 1.0)
      .closePath()
      .fill(BLACK);
    // burst over the chest
    const bx = cx;
    const by = cy - s * 0.34;
    const spikes = 10;
    doc.moveTo(bx, by - s * 0.62);
    for (let i = 1; i <= spikes * 2; i++) {
      const ang = (Math.PI * 2 * i) / (spikes * 2) - Math.PI / 2;
      const rr = i % 2 ? s * 0.28 : s * 0.62;
      doc.lineTo(bx + Math.cos(ang) * rr, by + Math.sin(ang) * rr);
    }
    doc.closePath().fill(BLACK);
    doc.restore();
  },

  /** GHS09 — hazardous to the environment: a dead tree and a fish */
  environment(doc, cx, cy, s) {
    const X = (u) => cx + u * s;
    const Y = (v) => cy + v * s;
    doc.save();

    // water surface
    doc.save().lineWidth(s * 0.11).strokeColor(BLACK).lineCap("butt");
    doc.moveTo(X(-0.98), Y(0.3)).lineTo(X(0.98), Y(0.3)).stroke();
    doc.restore();

    // dead tree
    doc.moveTo(X(-0.7), Y(0.96)).lineTo(X(-0.6), Y(-0.9)).lineTo(X(-0.44), Y(-0.9)).lineTo(X(-0.56), Y(0.96)).closePath().fill(BLACK);
    doc.save().lineWidth(s * 0.1).strokeColor(BLACK).lineCap("round");
    for (const [ax, ay, bx, by] of [
      [-0.6, 0.02, -0.96, -0.36],
      [-0.55, -0.2, -0.16, -0.7],
      [-0.58, 0.22, -0.98, 0.02],
      [-0.52, -0.44, -0.26, -0.9],
    ]) {
      doc.moveTo(X(ax), Y(ay)).lineTo(X(bx), Y(by)).stroke();
    }
    doc.restore();

    // fish, floating on its side
    const fx = X(0.5);
    const fy = Y(0.72);
    doc.save();
    doc.ellipse(fx, fy, s * 0.42, s * 0.18).fill(BLACK);
    doc.moveTo(fx + s * 0.4, fy).lineTo(fx + s * 0.62, fy - s * 0.2).lineTo(fx + s * 0.62, fy + s * 0.2).closePath().fill(BLACK);
    doc.restore();

    doc.restore();
  },
};

export const CLP = [
  { id: "explosive", symbol: "explosive", name: "Explosive" },
  { id: "flammable", symbol: "flame", name: "Flammable" },
  { id: "oxidising", symbol: "flameCircle", name: "Oxidising" },
  { id: "gas-under-pressure", symbol: "gasCylinder", name: "Gas under pressure" },
  { id: "corrosive", symbol: "corrosive", name: "Corrosive" },
  { id: "acute-toxicity", symbol: "skull", name: "Acute toxicity" },
  { id: "irritant", symbol: "exclamation", name: "Irritant / health hazard" },
  { id: "serious-health-hazard", symbol: "health", name: "Serious health hazard" },
  { id: "environment", symbol: "environment", name: "Hazardous to the environment" },
];

export function drawPictogram(doc, symbol, x, y, size) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const half = size / 2;
  const border = size * 0.085;

  doc.save();
  doc
    .moveTo(cx, cy - half)
    .lineTo(cx + half, cy)
    .lineTo(cx, cy + half)
    .lineTo(cx - half, cy)
    .closePath()
    .lineWidth(border)
    .strokeColor(RED)
    .stroke();
  doc.restore();

  const innerHalf = half - border * 0.98;
  const s = (innerHalf * Math.SQRT2) / 2;
  doc.save();
  SYMBOLS[symbol](doc, cx, cy, s);
  doc.restore();
}
