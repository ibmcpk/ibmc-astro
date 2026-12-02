#!/usr/bin/env python3
"""
Extract the numbered sub-topics from the IB DP mathematics subject guides into
tools/pdf/data/syllabus.json, which the PDF builder reads.

The guides carry each sub-topic as a two-column table: a level + code label
("SL 3.5", "AHL 2.12") followed by the content cell. Extraction keeps the content
cell's own words, trimmed to the first meaningful clause so the printed list
stays readable — the guide's full guidance text is not reproduced.

Usage:  python3 scripts/extract-syllabus.py <AA guide.pdf> <AI guide.pdf>
Requires: pypdf
"""
import json
import pathlib
import re
import sys

from pypdf import PdfReader

DROP = {
    "Content",
    "Guidance, clarification and syllabus links",
    "Content Guidance, clarification and syllabus links",
    "Download connections template",
}

# Titles are cut at the first full stop or semicolon that ends a clause, and a
# dangling connective is stripped so no row ends in "and" or "where".
DANGLING = re.compile(r"\s+(and|or|where|including|with|of|in|to|for|the|a|an)$", re.I)


def clean(text: str) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    # exponents: ax2 -> ax², d²x dt² already fine, nx^{n-1} left as printed
    SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹"
    text = re.sub(r"(?<=[a-zA-Z\)])(\d{1,2})(?![\d.])",
                  lambda m: "".join(SUP[int(d)] for d in m.group(1)), text)
    # the guide's exponent glyphs come out as bare digits: a × 10k -> a × 10ᵏ
    text = text.replace(" × 10k", " × 10ᵏ")
    # split at the first sentence end, keeping abbreviations such as "eg." intact
    text = re.split(r"(?<=[a-z\)\]])\s*[.;]\s+", text)[0]
    # a trailing colon, hyphen or connective means the cell wrapped: trim it so
    # no printed row ends mid-clause
    text = text.strip(" ,;·:")
    text = re.sub(r"\s*[-–—]$", "", text).strip()
    text = text.rstrip(".")
    # cells cut off by a wrapped table cell or bracketed context end mid-phrase;
    # drop the dangling fragment rather than print a half-sentence
    text = re.sub(r"\s*\((?!.*\))", " ", text)
    text = re.sub(r"\s+(its|their|and|or|where|with|for|of|in|to|by|on|maximum|minimum)$", "", text, flags=re.I)
    text = re.sub(r"\s+(then|that)$", "", text, flags=re.I)
    text = DANGLING.sub("", text).strip(" ,;·:-")
    return (text[:150] + "…") if len(text) > 150 else text


def extract(path: str, lo: int, hi: int) -> list:
    reader = PdfReader(path)
    blob = "\n".join((reader.pages[i].extract_text() or "") for i in range(lo, hi))
    codes = [
        (m.start(), m.group(1), m.group(2))
        for m in re.finditer(r"(?m)^(SL|HL|AHL)\s*(\d{1,2}\.\d{1,2})\s*$", blob)
    ]
    rows = []
    for idx, (pos, level, code) in enumerate(codes):
        end = codes[idx + 1][0] if idx + 1 < len(codes) else len(blob)
        chunk = blob[pos:end]
        lines = [l.strip() for l in chunk.split("\n")[1:] if l.strip() and l.strip() not in DROP]
        title = clean(lines[0]) if lines else ""
        if not title or title in (".", "·"):
            continue
        rows.append({"level": level, "code": code, "title": title})
    return rows


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    aa, ai = sys.argv[1], sys.argv[2]
    data = {
        "AA": extract(aa, 32, 92),
        "AI": extract(ai, 32, 92),
    }
    out = pathlib.Path(__file__).resolve().parent.parent / "data" / "syllabus.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(data, indent=1, ensure_ascii=False))
    print(f"AA {len(data['AA'])} rows, AI {len(data['AI'])} rows → {out}")


if __name__ == "__main__":
    main()
