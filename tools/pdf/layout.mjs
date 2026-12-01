/**
 * Page templates shared by the resource documents.
 */
import {
  MARGIN,
  CONTENT_W,
  CONTENT_BOTTOM,
  COLOR,
  titleBlock,
  heading,
  para,
  hr,
  note,
  bulletList,
} from "./lib.mjs";

export const SOURCE = "IB MYP Sciences guide (MYP320), for use from September 2014";

/** Small printed source line at the end of a document. */
export function sourceNote(doc, y, { pages, extra } = {}) {
  if (y > CONTENT_BOTTOM - 26) return y;
  const text = [
    `Source: ${SOURCE}${pages ? `, ${pages}` : ""}.`,
    extra ?? "",
    "Reproduced for teaching reference; wording is the IB’s own, layout and design belong to IBMC (ibmc.pk).",
  ]
    .filter(Boolean)
    .join(" ");
  hr(doc, y, { color: COLOR.rule });
  doc.font("italic").fontSize(6.6).fillColor(COLOR.muted).text(text, MARGIN.left, y + 5, { width: CONTENT_W, lineGap: 1.4 });
  return doc.y + 4;
}

export { titleBlock, heading, para, hr, note, bulletList, MARGIN, CONTENT_W, CONTENT_BOTTOM, COLOR };
