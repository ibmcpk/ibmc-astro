# IBMC site policy

The rules this site is built to, and how each one is checked. Nothing here is
advice: if a rule is written down it should either be enforced by
`npm run check` or be listed under **[manual]** because a script cannot see it.

```bash
npm run check     # everything except the manual list
npm run build     # runs the check first, then builds
```

The check runs in three places, so a rule cannot quietly stop being true:

| Where | When | What it stops |
| --- | --- | --- |
| `pre-commit` (husky) | every commit | formatting; the checklist runs before a push |
| `prebuild` (`npm run build`) | every local build | a broken page or PDF leaving your machine |
| CI (`astro.yml`) | every push to `main` | a broken page or PDF going live |

**Saving is publishing.** A save in Pages CMS commits to `main`, CI runs the
checks and the build, and if they pass the site deploys — usually within a
minute or two. There is no publish button and nothing to remember to press.
Two consequences worth knowing:

- The live site changes as soon as a save passes the checks. Check the live page
  a few minutes after saving, not before.
- A failing check stops the deploy but does not undo the save: the commit is in
  `main`, so the next save that passes will take both changes live. If a save
  fails, fix it — don't save again over the top.

Formatting is not checked in CI. Pages CMS writes markdown as it was typed, and
a save that is only oddly spaced should not hold the site back; `pre-commit`
still formats whatever you commit locally.

If the check fails, the deploy does not happen. Do not "fix" a failure by
changing the rule unless the rule is genuinely wrong — say why in the commit.

---

## 1. Content

**1.1 Official IB material only.** Every resource reproduces the guide being
used: wording, numbering and tables as the IB prints them. Three exceptions, all
labelled on the page and in the PDF:

- the CLP hazard pictograms post, which is Regulation (EC) No 1272/2008 Annex V;
- the MYP mathematics practice papers, whose questions are written here in the
  shape and marking style of an MYP examination. MYP past papers are not
  released by the IB, so nothing in them is reproduced from one, and every one
  of those posts says so in its last paragraph;
- the study posters, which are our own summaries of course content rather than
  reproductions of a page of any guide. Every poster says on its foot line and
  in its post that it is not an IB, College Board or other publisher's
  document.

**1.2 Quotes are verbatim and credited.** Wording, set and item number come from
the Contentions archive; the attribution is always `S. Abdul Hakim`. A quote
never appears on a resource page without its `Contentions <set>, <n>` reference.
No religious terminology in the quote bank — it is a school resource.

**1.3 Each post has an identity.** Slug, title, description, date and at least
one tag. A slug is lower-case kebab-case: `math-aa-sl-formula-booklet`, never
`comparing-iA-tone-and-style`. Slugs in `LEGACY_SLUGS` in `scripts/check.mjs`
are already published and stay as they are, because the static host has no
redirects.

**1.4 Tags come from the taxonomy.** Programme (`MYP`, `IBDP`, `SAT`), Subject
(`Math`, `Math AI`, `Math AA`, `Sciences`, `Physics`, `Chemistry`, `Biology`),
Type (`Topic list`, `Posters`, `eAssessments`, `Formula booklet`, `Formula sheet`,
`Data booklet`, `iA`, `Exam prep`, `Safety`, `Vocabulary`, `Apps`). Labels live
in `TAG_LABELS` in `src/utils/slugify.ts` — an unlabelled tag is invisible to
readers, so add the label before using the tag. Spell it **Math**, not Maths;
**iA**, not IA.

**1.5 Study posters are one sheet.** A poster is a single A4 page, portrait,
greyscale, drawn in strokes rather than filled blocks so it prints on a laser
printer without smearing, and set no smaller than 7 pt on a figure. It carries
the house footer (quote left, page number right) like every other resource. The
poster builders live in `tools/pdf/posters/` and share `kit.mjs`.

## 2. Files

**2.1 Names.** Every PDF is `<kebab-name>_ibmc.pk.pdf` in
`public/post-pdfs/`. The name says what the file is; the domain says where it
came from, so a file found loose on a laptop is still traceable. No generic
names (`download.pdf`, `final`, `v2`, a date).

**2.2 Registration.** Every published PDF is an entry in
`tools/pdf/names.mjs`, so `npm run pdf:resources` can regenerate it. A post may
only offer a file that exists, and a file that no post offers is a mistake.

**2.3 Social links are content, not code.** They live in `src/data/socials.ts`
and are edited under *Site settings* in the CMS. A network name must match an
icon in `src/assets/socialIcons.ts`, the link must be an absolute `https://`,
`mailto:` or `tel:` URL, and `active: false` hides a row without deleting it.
The checklist stops the build if a name has no icon or a URL is not absolute.

**2.4 Official files keep their own metadata.** The four IB formula booklets are
served exactly as issued: their title stays the IB's, their author stays blank,
their text is untouched. Renaming the file is allowed; editing the document is
not. Everything we generate ourselves is authored `IBMC — ibmc.pk`.

## 3. Generated PDFs

**3.1 Footer.** Every generated PDF closes each page with the quote on the left
and the page number on the right: `"<quote>" — S. Abdul Hakim` in italic
6.9 pt muted, and `n / N` (sciences) or `Page n of N` (maths) in bold 7.4 pt.
The check reads the PDF's real text layer, so a footer that is drawn but not
extractable counts as missing.

**3.2 Type.** PT Sans for sciences; PT Sans with Libertinus Serif for maths, so
an expression is set in a face that has the glyphs (`∫ ∑ √ ∈ ℕ ℚ ⇒`). A missing
glyph logs a warning during the build; do not ignore it.

**3.3 Size.** A4, one or two sides, printable without a colour printer. A
resource that needs more than two sides is two resources.

## 4. Pages

**4.1 A download panel near the top.** A reader who came for the printable file
should not scroll nine screens of tables to find it. The panel sits above the
body, below the title.

**4.2 A quote closes every post.** Chosen from the post's slug so it is stable,
with a quiet link to the wall at `/quotes/`.

**4.3 Both themes are readable.** Every foreground passes 4.5:1 against both
grounds in both themes. The tokens are in `src/styles/base.css`; the reading
page's type scale is deliberately outside Tailwind's layers so the typography
plugin's own `.prose` defaults cannot override the theme (this is what made dark
mode unreadable once — grey `#374151` on indigo, 1.17:1).

**4.4 No publish button.** The CMS save is the publish. A separate button was
tried and removed: it made every save a two-step job that was easy to forget,
and its workflow dispatch could fail in ways the editor could not see or fix.

**4.5 Phones first.** The header must not wrap its wordmark; tables scroll
horizontally rather than overflowing; the search field takes focus on arrival.

---

## [manual] Before you save

A script cannot check these, so they are part of the routine:

- [ ] Open the page in **both themes** — headings, links, one table, the quote
      wall, and one long post end to end.
- [ ] Look at it at **phone width**: header, download panel, tables, footer.
- [ ] Open **one PDF** on a phone: margins, the footer quote, the page numbers.
- [ ] Confirm any new factual claim against **the guide itself**, not a summary
      of it — including dates, marks, hours and topic codes.
- [ ] Read the post's first sentence with a teacher's eye: does it say what the
      resource is for, in one line?

## Changing this file

Add a rule at the level where it can be checked, then add the check to
`scripts/check.mjs` in the same commit. A rule that only lives in prose will be
forgotten; a rule that only lives in code has no explanation for the next
person. Keep the two together.
