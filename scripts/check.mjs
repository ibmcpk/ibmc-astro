/**
 * Pre-flight checklist for ibmc.pk.
 *
 *   node scripts/check.mjs           check everything
 *   node scripts/check.mjs --fix     also rewrite generated PDF metadata
 *
 * Every rule here is something that has actually gone wrong on this site at
 * least once. The point is that none of them can go wrong silently again: the
 * script is run by `npm run build`, by husky before a commit, and by CI before
 * a deploy. If it fails, the site does not go out.
 *
 * Rules marked [repo] are standing policy and must keep passing. Rules marked
 * [web] describe decisions already made; see docs/POLICY.md.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIX = process.argv.includes("--fix");

const BLOG_DIR = path.join(ROOT, "src/content/blog");
const PDF_DIR = path.join(ROOT, "public/post-pdfs");
const NAMES_FILE = path.join(ROOT, "tools/pdf/names.mjs");
const TOGGLE_FILE = path.join(ROOT, "public/toggle-theme.js");

const results = [];
const record = (level, area, message, extra) =>
  results.push({ level, area, message, extra });

const pass = (area, message) => record("pass", area, message);
const fail = (area, message, extra) => record("fail", area, message, extra);
const warn = (area, message) => record("warn", area, message);

// ---------------------------------------------------------------- helpers

const read = p => fs.readFileSync(p, "utf8");

/** Frontmatter of a content file, parsed just enough for what we check. */
function frontmatter(file) {
  const text = read(file);
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return { data: {}, body: text };
  const block = match[1];
  const data = {};

  // key: value  (single line, quoted or bare)
  for (const line of block.split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w]*):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    let value = rawValue.trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value !== "") data[key] = value;
  }

  // tags: a block list
  const tagBlock = block.match(/^tags:\s*\n((?:\s+-\s.*\n?)+)/m);
  if (tagBlock) {
    data.tags = tagBlock[1]
      .split("\n")
      .map(l => l.replace(/^\s*-\s*/, "").trim())
      .filter(Boolean);
  }

  // every PDF the post offers
  data.pdfs = [...block.matchAll(/["']?(\/post-pdfs\/[^"'\s]+\.pdf)["']?/g)].map(
    m => m[1]
  );

  return { data, body: text };
}

const isSlug = s => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

/**
 * Slugs published before this rule existed. Renaming them breaks inbound links
 * and the static host has no redirects, so they are left alone. Add here only
 * for a URL that is already live, with the date and the reason — everything new
 * must be lower-case kebab-case.
 */
const LEGACY_SLUGS = new Map([
  [
    "comparing-iA-tone-and-style",
    "live since 28 Oct 2026; renaming would break the published URL",
  ],
]);

/** Raw (uncompressed) streams of a PDF, as strings, for a cheap text scan. */
function pdfStreams(file) {
  const buf = fs.readFileSync(file);
  const streams = [];
  const latin = buf.toString("latin1");
  let i = 0;
  while ((i = latin.indexOf("stream", i)) !== -1) {
    let start = i + 6;
    if (latin[start] === "\r") start += 1;
    if (latin[start] === "\n") start += 1;
    const end = latin.indexOf("endstream", start);
    if (end === -1) break;
    const raw = buf.subarray(start, end);
    try {
      streams.push(zlib.inflateSync(raw).toString("latin1"));
    } catch {
      streams.push(raw.toString("latin1"));
    }
    i = end + 9;
  }
  return streams;
}

// ---------------------------------------------------------------- the rules

const posts = fs
  .readdirSync(BLOG_DIR)
  .filter(f => f.endsWith(".md"))
  .map(file => {
    const base = file.replace(/\.md$/, "");
    const { data, body } = frontmatter(path.join(BLOG_DIR, file));
    // Astro uses frontmatter slug when present, else the filename
    const slug = data.slug ?? base;
    return { file, base, slug, data, body };
  });

const slugCounts = new Map();
for (const p of posts) slugCounts.set(p.slug, (slugCounts.get(p.slug) ?? 0) + 1);

// --- 1. every post has a usable identity -------------------------------
{
  const problems = [];
  for (const p of posts) {
    if (!isSlug(p.slug) && !LEGACY_SLUGS.has(p.slug))
      problems.push(`${p.file}: slug "${p.slug}" is not lower-case kebab-case`);
    if (!p.data.title) problems.push(`${p.file}: no title`);
    if (!p.data.description) problems.push(`${p.file}: no description`);
    if (!p.data.pubDatetime) problems.push(`${p.file}: no pubDatetime`);
    if (!p.data.tags?.length) problems.push(`${p.file}: no tags`);
    if ((slugCounts.get(p.slug) ?? 0) > 1)
      problems.push(`${p.file}: slug "${p.slug}" is used by more than one post`);
    const where = p.body.replace(/^---[\s\S]*?---/, "");
    if (!where.trim()) problems.push(`${p.file}: empty body`);
  }
  problems.length
    ? fail("posts", `${problems.length} frontmatter problem(s)`, problems)
    : pass("posts", `${posts.length} posts have slug, title, description, date, tags and a body`);
}

// --- 1b. a future-dated post is a queue, not a pile --------------------
// Posts are scheduled by giving them a future `pubDatetime`; the site hides
// them until that date. Two on the same date is how a queue turns into a pile
// published in one morning by accident.
{
  // only the queue matters: posts already published may share a backfilled date
  const today = new Date().toISOString().slice(0, 10);
  const dated = posts
    .filter(p => p.data.pubDatetime)
    .map(p => ({ file: p.file, date: String(p.data.pubDatetime).slice(0, 10) }))
    .filter(p => p.date >= today);
  const seen = new Map();
  for (const p of dated) seen.set(p.date, [...(seen.get(p.date) ?? []), p.file]);
  const collisions = [...seen.entries()].filter(([, files]) => files.length > 1);
  collisions.length
    ? fail(
        "schedule",
        `${collisions.length} date(s) carry more than one post`,
        collisions.map(([d, files]) => `${d}: ${files.join(", ")}`)
      )
    : pass("schedule", `${dated.length} queued post(s), no two on one date`);
}

// --- 2. tags are in the taxonomy ---------------------------------------
{
  let labels = {};
  const labelsFile = path.join(ROOT, "src/utils/slugify.ts");
  const src = read(labelsFile);
  const block = src.match(/TAG_LABELS[^{]*\{([\s\S]*?)\n\}/);
  if (block) {
    // keys are bare where they are plain identifiers, quoted where not
    for (const m of block[1].matchAll(/"?([A-Za-z0-9-]+)"?:\s*"([^"]+)"/g)) {
      labels[m[1]] = m[2];
    }
  }
  const unknown = new Set();
  for (const p of posts) {
    for (const tag of p.data.tags ?? []) {
      const key = tag
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      if (!labels[key]) unknown.add(`${tag}  (${p.file})`);
    }
  }
  if (!Object.keys(labels).length) fail("tags", "cannot read TAG_LABELS from src/utils/slugify.ts");
  else if (unknown.size)
    fail("tags", `${unknown.size} tag(s) outside the taxonomy`, [...unknown]);
  else pass("tags", `all tags resolve through TAG_LABELS (${Object.keys(labels).length} labels)`);

  // spellings the site standardised on
  for (const p of posts) {
    for (const tag of p.data.tags ?? []) {
      if (/^maths$/i.test(tag.trim())) fail("tags", `${p.file}: "Maths" should be "Math"`);
    }
  }
}

// --- 3. every PDF a post offers exists, and none is orphaned ------------
{
  const wanted = new Map(); // filename -> posts offering it
  for (const p of posts) {
    for (const url of p.data.pdfs) {
      const name = path.basename(url);
      if (!wanted.has(name)) wanted.set(name, []);
      wanted.get(name).push(p.slug);
    }
  }
  const onDisk = fs.existsSync(PDF_DIR)
    ? fs.readdirSync(PDF_DIR).filter(f => f.endsWith(".pdf"))
    : [];

  const missing = [...wanted.keys()].filter(n => !onDisk.includes(n));
  const orphaned = onDisk.filter(n => !wanted.has(n));

  missing.length
    ? fail("pdfs", `${missing.length} PDF(s) linked but not on disk`, missing.map(m => `public/post-pdfs/${m}`))
    : pass("pdfs", `all ${wanted.size} linked PDFs exist in public/post-pdfs`);

  orphaned.length
    ? fail("pdfs", `${orphaned.length} PDF(s) on disk that no post offers`, orphaned.map(o => `public/post-pdfs/${o}`))
    : pass("pdfs", `no orphaned PDFs (${onDisk.length} files, all referenced)`);
}

// --- 4. filename rule: <slug-ish>_ibmc.pk.pdf --------------------------
{
  const onDisk = fs.readdirSync(PDF_DIR).filter(f => f.endsWith(".pdf"));
  const badShape = onDisk.filter(f => !/^[a-z0-9]+(?:-[a-z0-9]+)*_ibmc\.pk\.pdf$/.test(f));
  const known = new Set();
  const namesSrc = read(NAMES_FILE);
  for (const m of namesSrc.matchAll(/"([a-z0-9._-]*_ibmc\.pk\.pdf)"/g)) known.add(m[1]);

  badShape.length
    ? fail("pdf-names", `${badShape.length} file(s) break the <name>_ibmc.pk.pdf rule`, badShape)
    : pass("pdf-names", `every PDF is <kebab-name>_ibmc.pk.pdf`);

  const unregistered = onDisk.filter(f => !known.has(f));
  unregistered.length
    ? fail("pdf-names", `${unregistered.length} file(s) not registered in tools/pdf/names.mjs`, unregistered)
    : pass("pdf-names", "every PDF is registered in names.mjs, so the builder can regenerate it");

  // No generic names: the domain alone, "download", "document", dates, v1/v2…
  const generic = onDisk.filter(f =>
    /^(download|document|file|resource|untitled|new)[_-]/i.test(f) ||
    /^ibmc\.pk\.pdf$/.test(f) ||
    /\b(final|copy|v\d)\b/i.test(f) ||
    /\d{4}-\d{2}-\d{2}_/.test(f)
  );
  generic.length
    ? fail("pdf-names", `${generic.length} file(s) carry a generic name`, generic)
    : pass("pdf-names", "no generic filenames (download/document/final/v2/dated)");
}

// --- 5. PDF metadata: author, title ------------------------------------
// Both may be written inline `(text)` or as a reference to a string object.
{
  const onDisk = fs.readdirSync(PDF_DIR).filter(f => f.endsWith(".pdf"));
  const INLINE_OR_REF = "(\\(|<|\\d+\\s+0\\s+R)";
  const hasField = (blob, field) =>
    new RegExp("\\/" + field + "\\s*" + INLINE_OR_REF).test(blob);

  const missingAuthor = [];
  const missingTitle = [];
  for (const name of onDisk) {
    const blob = fs.readFileSync(path.join(PDF_DIR, name)).toString("latin1");
    if (!hasField(blob, "Author")) missingAuthor.push(name);
    if (!hasField(blob, "Title")) missingTitle.push(name);
  }

  const officialDoc = f => /formula-booklet_ibmc\.pk\.pdf$/.test(f);
  const missingAuthorUnexpected = missingAuthor.filter(f => !officialDoc(f));
  missingAuthorUnexpected.length
    ? fail(
        "pdf-metadata",
        `${missingAuthorUnexpected.length} PDF(s) with no /Author`,
        missingAuthorUnexpected
      )
    : pass(
        "pdf-metadata",
        `every generated PDF names an author; the ${missingAuthor.length} official IB booklets keep their own metadata`
      );

  // The four official IB booklets carry the IB's own title; that is intended.
  const official = officialDoc;
  const unexpected = missingTitle.filter(f => !official(f));
  if (unexpected.length)
    fail("pdf-metadata", `${unexpected.length} PDF(s) with no /Title`, unexpected);
  else if (missingTitle.length)
    pass(
      "pdf-metadata",
      `generated PDFs name a title; the ${missingTitle.length} official IB booklets keep the IB's own`
    );
  else pass("pdf-metadata", "every PDF names a title");

  const generator = read(path.join(ROOT, "tools/pdf/lib.mjs"));
  const authorLine = generator.match(/Author:\s*"([^"]+)"/);
  authorLine && authorLine[1].includes("IBMC")
    ? pass("pdf-metadata", `generated PDFs are authored "${authorLine[1]}"`)
    : fail("pdf-metadata", "tools/pdf/lib.mjs must set Author to the IBMC name");
}

// --- 6. PDF footers: the quote and the page number ---------------------
// pdfkit subsets its fonts, so a footer cannot be found by searching the bytes
// for "Abdul". unpdf (a serverless build of pdf.js, ~3 MB) gives the real text
// layer, which is also what a reader's copy/paste or a screen reader sees.
let extractPdfText = null;
try {
  const { extractText, getDocumentProxy } = await import("unpdf");
  extractPdfText = async file => {
    const doc = await getDocumentProxy(new Uint8Array(fs.readFileSync(file)));
    const { text } = await extractText(doc, { mergePages: true });
    return text;
  };
} catch (error) {
  extractPdfText = null;
  record(
    "warn",
    "pdf-footers",
    `unpdf could not be loaded (${error.code ?? error.message})`
  );
}

{
  const onDisk = fs.readdirSync(PDF_DIR).filter(f => f.endsWith(".pdf"));
  const generated = onDisk.filter(f => !/formula-booklet_ibmc\.pk\.pdf$/.test(f));

  if (!extractPdfText) {
    fail(
      "pdf-footers",
      "cannot read the PDF text layer: `npm install` to get unpdf, then re-run",
      ["without it the footer rule cannot be checked"]
    );
  } else {
    const noAttribution = [];
    const noPageNumber = [];
    for (const name of generated) {
      let text = "";
      try {
        text = await extractPdfText(path.join(PDF_DIR, name));
      } catch (error) {
        noAttribution.push(`${name}: could not be read (${error.message})`);
        continue;
      }
      const flat = text.replace(/\s+/g, " ");
      if (!/Abdul Hakim/.test(flat))
        noAttribution.push(`${name}: no "S. Abdul Hakim" in the text layer`);
      const pages = (flat.match(/\d+ \/ \d+|Page \d+ of \d+/g) ?? []).length;
      if (!pages) noPageNumber.push(`${name}: no page number found`);
    }

    noAttribution.length
      ? fail("pdf-footers", `${noAttribution.length} generated PDF(s) with no attribution`, noAttribution)
      : pass("pdf-footers", `${generated.length} generated PDFs carry "S. Abdul Hakim"`);

    noPageNumber.length
      ? fail("pdf-footers", `${noPageNumber.length} generated PDF(s) with no page number`, noPageNumber)
      : pass("pdf-footers", `${generated.length} generated PDFs carry a page number`);
  }
}

// --- 7. social links (edited in Pages CMS) ----------------------------
{
  const file = path.join(ROOT, "src/data/socials.ts");
  const src = read(file);
  const icons = read(path.join(ROOT, "src/assets/socialIcons.ts"));
  const iconNames = new Set(
    [...icons.matchAll(/^\s{2}([A-Z][A-Za-z]+):\s*`/gm)].map(m => m[1])
  );

  const entries = [];
  let current = null;
  for (const line of src.split("\n")) {
    const name = line.match(/name:\s*"([^"]+)"/);
    const href = line.match(/href:\s*"([^"]+)"/);
    if (name) current = { name: name[1] };
    if (href && current) {
      current.href = href[1];
      entries.push(current);
      current = null;
    }
    // one entry per object; a name without an href is a half-written row
    if (/^\s*\{\s*$/.test(line)) current = null;
  }

  if (!entries.length) {
    fail("socials", "no social links found in src/data/socials.ts");
  } else {
    const badIcon = entries.filter(e => !iconNames.has(e.name)).map(e => e.name);
    const badHref = entries.filter(
      e => !/^(https?:\/\/|mailto:|tel:)[^\s]+$/.test(e.href)
    );

    badIcon.length
      ? fail("socials", `${badIcon.length} network(s) with no icon`, [
          ...new Set(badIcon),
          `icons available: ${[...iconNames].join(", ")}`,
        ])
      : pass("socials", `all ${entries.length} networks have an icon`);

    badHref.length
      ? fail(
          "socials",
          `${badHref.length} social link(s) that are not a full URL`,
          badHref.map(e => `${e.name}: ${e.href}`)
        )
      : pass("socials", "every social link is an absolute URL or mailto:");
  }
}

// --- 8. repo hygiene ---------------------------------------------------
{
  const wfDir = path.join(ROOT, ".github/workflows");
  const wfFile = fs
    .readdirSync(wfDir)
    .filter(f => /\.ya?ml$/.test(f))
    .map(f => path.join(wfDir, f))
    .find(f => /astro (build|check)/.test(read(f)));
  const wf = read(wfFile);
  // prettier is deliberately absent: the CMS writes markdown as typed, so a
  // formatting check in CI would block a save. pre-commit still formats.
  const steps = [
    [/astro check/, "astro check"],
    [/eslint/, "eslint"],
    [/npm run check|manager }} run check/, "npm run check"],
  ];
  const absent = steps.filter(([re]) => !re.test(wf)).map(([, name]) => name);
  absent.length
    ? fail("ci", `deploy workflow does not run: ${absent.join(", ")}`)
    : pass("ci", "deploy workflow runs type check, lint, the checklist, then builds and deploys");
}

// --- 9. house rules that have specific reasons ------------------------
{
  // religious terminology is kept off the resource templates
  const QUOTES = read(path.join(ROOT, "src/data/contentions.ts"));
  const banned = /\b(Allah|God|Qur'?an|Prophet|hadith|sunnah|masjid|mosque|prayer|du'?a)\b/i;
  const offenders = QUOTES.split("\n")
    .filter(l => /text:/.test(l) && banned.test(l))
    .map(l => l.trim().slice(0, 72));
  offenders.length
    ? fail("house-rules", `${offenders.length} quote(s) carry religious terminology`, offenders)
    : pass("house-rules", "no religious terminology in the quote bank");

  // the theme toggle must actually persist a choice
  const toggle = read(TOGGLE_FILE);
  toggle.includes("localStorage.setItem") && toggle.includes("data-theme")
    ? pass("house-rules", "theme toggle persists the reader's choice")
    : fail("house-rules", "public/toggle-theme.js no longer persists the theme");

  // every downloadable resource is a PDF under /post-pdfs
  const bad = [];
  for (const p of posts) {
    const fm = p.body.match(/^---[\s\S]*?---/)?.[0] ?? "";
    for (const m of fm.matchAll(/href:\s*"([^"]+)"/g)) {
      const href = m[1];
      if (href.startsWith("http") || href.startsWith("/") === false) continue;
      if (href.startsWith("/post-pdfs/") && !href.endsWith(".pdf")) bad.push(`${p.file}: ${href}`);
    }
  }
  bad.length ? fail("house-rules", "download links must point at a .pdf", bad) : pass("house-rules", "download links point at PDFs");
}

// --- 10. things that are decisions, not errors -------------------------
{
  warn(
    "manual",
    "read the page in both themes: headings, links, tables, the quote wall and a long post"
  );
  warn(
    "manual",
    "open one PDF on a phone before publishing: margins, footer quote, page numbers"
  );
}

// ---------------------------------------------------------------- report

const order = [
  "posts",
  "tags",
  "pdfs",
  "pdf-names",
  "pdf-metadata",
  "pdf-footers",
  "socials",
  "ci",
  "house-rules",
  "manual",
];
results.sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area));

const icon = { pass: "✓", fail: "✗", warn: "!" };
let lastArea = null;
for (const r of results) {
  if (r.area !== lastArea) {
    console.log(`\n${r.area}`);
    lastArea = r.area;
  }
  console.log(`  ${icon[r.level]} ${r.message}`);
  for (const line of r.extra ?? []) console.log(`      ${line}`);
}

const failures = results.filter(r => r.level === "fail").length;
const passes = results.filter(r => r.level === "pass").length;
const warnings = results.filter(r => r.level === "warn").length;
console.log(
  `\n${failures ? "FAILED" : "OK"} — ${passes} checks passed, ${failures} failed, ${warnings} for you to look at.\n`
);

if (failures) {
  console.log(
    "These must be fixed before the site goes out. See docs/POLICY.md for why each rule exists.\n"
  );
  for (const r of results.filter(x => x.level === "fail")) {
    console.log(`  ${r.area}: ${r.message}`);
    for (const line of r.extra ?? []) console.log(`    ${line}`);
  }
  console.log("");
}

process.exit(failures ? 1 : 0);
