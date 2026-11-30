# ibmc.pk repository review — improvement plan

Audit of `ibmcpk/ibmc-astro` (AstroPaper 4.2 + Pages CMS on GitHub Pages) at commit
`d139113`. Findings are ordered by impact. Every item below was verified against the
code or against a local production build (`astro build`); where something could not be
checked from this sandbox, it is flagged.

---

## TL;DR — the five things worth doing first

1. **Astro 4.2.1 is end‑of‑life with a known critical RCE advisory.** Bump to the last
   4.x (`4.16.19`) immediately, then plan the Astro 5/6/7 upgrade. Today's build ships
   old View Transitions, so the 4.16 upgrade is the low‑risk step.
2. **Tag hygiene is broken.** 21 tags for 15 posts, with case duplicates (`ibdp`/`IBDP`,
   `Math Ai`/`math-ai`, `resource`/`resources`), and `iA` is rendered lowercase as `ia`
   because tag labels are slugified before display.
3. **Social/OG metadata is wrong.** Two posts put a sentence in `ogImage:`, producing
   `og:image` URLs that 404. There is no `og:type` anywhere, and per‑post generated OG
   images have broken names for posts that set a front‑matter `slug`.
4. **The Join page doesn't work.** It links to `https://tally.so/embed/...` with visible
   literal `++` markers — visitors land on a bare embed shell instead of a form.
   *(Fixed: both forms now open in a new tab from proper buttons.)*
5. **Content integrity isn't enforced.** No CI for `astro check`/lint; `./image.png` and
   `./image-2.png` are generic, half‑megabyte PNGs; one filename ends in `.md.md`.

---

## 1. Dependencies and security

| Finding | Evidence |
| --- | --- |
| `astro@4.2.1` is far behind | latest 4.x is **4.16.19**; npm audit reports `astro: critical` (range `<=7.4.4`) from 19 stacked advisories, including **GHSA-26w7-cxv4-gfx2 Remote code execution through AVIF image optimization** (patched `7.2.8`) |
| `npm audit` totals | **2 critical, 30 high, 14 moderate, 5 low** in the tree |
| Jampack chain is stale | `@divriots/jampack@0.23` pulls `sharp`, `file-type`, `esbuild` versions with high advisory |
| `@astrojs/rss@4.0.2` | moderate — *XML Injection via Unescaped RSS Feed Fields*; fixed in `4.0.19` |
| `@astrojs/sitemap@3.0.5` | high (transitive `zod`); fixed in `3.7.6` |
| Other floating majors | `satori@0.10 → 0.64`, `@astrojs/tailwind@5 → 6`, `@astrojs/react@3 → 7`, `fuse.js@7.0 → 7.5` |

**Recommended sequence**

1. **Same‑day:** `astro@4.16.19`, `@astrojs/rss@4.0.19`, `@astrojs/sitemap@3.7.6`,
   `@astrojs/tailwind@6.0.2`, `@divriots/jampack@0.35`, `satori@0.64` (test the OG
   templates), `fuse.js@7.5`. This clears most advisories without touching View
   Transitions.
2. **Short term:** move to Astro 5/6/7. Astro 5 introduced the Content Layer and the
   `<ClientRouter />` replacement for `<ViewTransitions />`; several of the advisories
   above have **no 4.x patch** (e.g. `spreadProps` XSS fixed only in newer lines), so
   staying on 4.x leaves known issues open. Budget a small migration branch:
   `ViewTransitions → ClientRouter`, `astro:content` glob loader, and `@astrojs/tailwind`
   removal (used only as a Vite plugin here — Tailwind is at 3.4, no CSS‑first code).
3. Add **Dependabot or Renovate** (`.github/dependabot.yml`, weekly, grouped npm
   updates + GitHub Actions). Right now the dependency drift is invisible.

> Note: this is a fully static GitHub Pages site, so most Astro advisories (SSRF on
> headers, middleware bypass, server islands) are not directly exploitable in
> production — but the **dev server** advisories (arbitrary local file read) and the
> build‑time AVIF RCE are, and future server features would inherit the rest.

---

## 2. CI/CD and repo hygiene

`.github/workflows/` contains three workflows; only one is needed, and two of them
publish stale or misleading status.

- **`resize-images.yml`** runs on every push/PR to `main`, re‑encodes `public/**` at
  width 800/quality 85 **in the runner**, but `gonzalonaveira/gh-image-resizing`
  only writes files locally — it never commits or pushes. So the check is pure runtime
  waste (and it permanently downsizes nothing). Also keyed on `main, master` while the
  repo only has `main`. **Delete it**; image optimization belongs in CI build output or
  Page CMS upload constraints, not a no‑op post-processing job.
- **`_studio.yml`** installs `astro:db` tooling (`withastro/action-studio@main`) but the
  repo has **no `src/db`** and no `astro:db` dependency, and `ASTRO_STUDIO_APP_TOKEN` is
  referenced. Nothing uses it. **Delete it** (or drop the token env) to stop a failing
  noise job.
- **`astro.yml`** builds with `astro build --site … --base …` and never runs
  `npm run build`, so **Jampack is silently not applied in production** even though
  `package.json`'s `build` script uses it. Decide: either call `npm run build` and keep
  Jampack (it cut the local build from 6.47 MB → 3.42 MB), or drop Jampack and keep the
  workflow. Never have the two build paths diverge.
- **No quality gate.** There is no `astro check`, `eslint`, or format check in CI.
  Add a `verify` job on PRs (`npm ci && npx astro check && npx eslint . && npx prettier
  --check .`). Current baseline: `eslint` already **fails** on `currentYear` unused in
  `Footer.astro`, and `prettier --check` flags 19 files — either fix them or scope
  Prettier (see below) so CI starts green.
- **Prettier ignores almost everything.** `.prettierignore` is `/*` plus an allowlist;
  markdown content and `.pages.yml` are excluded from formatting, so CMS‑written bodies
  drift from repo style. If you want CMS markdown formatted, add `src/content/**/*.md`
  and `.pages.yml` to the allowlist, and make `{"files":"*.astro"}` consistent with
  Prettier 3's `overrides.files` glob.
- **Stale meta:** `package.json` is still `"name": "astro-paper", "version": "4.2.0",
  "private": false`. Rename to `ibmc-site`, set `private: true`.
- **README/LICENSE:** README credits the theme but doesn't explain
  `dev → build → deploy → CMS` or where content lives. Add a 10‑line "Editing content"
  section pointing at Pages CMS, and keep the attribution line in the LICENSE for the
  MIT theme.
- **`tsconfig.json` is TypeScript‑config JSONC but parsed as JSON** if any tool reads it
  strictly; there's a trailing comma before `}` (line 15). Harmless for `tsc`, but it
  breaks `JSON.parse`‑based tooling. Cheap to fix.
- **No `.nvmrc` / `engines`.** CI pins Node 20; `docker-compose.yml` pins `node:18`.
  Pick one (`22` LTS today) and express it in `.nvmrc` + `package.json#engines`.

---

## 3. Content model and CMS (`src/content/config.ts`, `.pages.yml`)

**`slug` is not a schema field.** `.pages.yml` exposes a `slug` field for posts, but the
Zod schema in `src/content/config.ts` doesn't declare it. Astro only uses the front‑matter
slug by convention (`parseEntrySlug` defaults to it), so the field works today but is
untyped and easy to break in the 4 → 7 upgrade. Either add `slug: z.string().optional()`
to the schema (and use `post.slug` everywhere — which the code already does) or drop the
field and rely on the filename template.

**Filename convention is split.** `2026-10-20-math-resource-list.md` (dated prefix) vs
`math-ai-formula-booklet.md` (no date) vs `math-ai-sl-syllabus-till-2027.md.md` (**double
extension** — Pages CMS's default template is `{year}-{month}-{day}-{primary}.md`, so new
posts get a date; older hand‑made files don't). Add `filename: "{primary}.md"` or keep the
dated template deliberately, and rename the `.md.md` file.

**Tags** (biggest editorial win):
- `tags: z.array(z.string()).default(["others"])` means a post that forgets tags becomes
  a permanently unfilterable "others" post. Prefer `z.array(z.string()).min(1)`.
- Normalise in `getUniqueTags` / `Tag`: currently `slugifyStr("iA") → "ia"` and the
  **display** uses the slug, so readers see lowercase `ia`; meanwhile `Math Ai` and
  `math-ai` are separate tags. Introduce a canonical map (e.g. `IBDP`, `MYP`, `iA`,
  `SAT`, `Math AI`) and show `tagName` (not `tag`) in `Tag.astro`.
- Consider a small fixed vocabulary for the CMS (`select` with `options.multiple` for
  `subject`, `level`, `resourceType`) instead of free‑text tags.

**Fields Pages CMS writes but the schema doesn't know** (`author`, `pubDatetime`,
`modDatetime`, `description` are declared correctly, but `title` is duplicated as the
label for `ogImage: label: Title` — a copy‑paste bug in `.pages.yml`). Also make `date`
in `view.fields` consistent (view shows `date`, the field is `pubDatetime`).

**Add a `featured`/`draft` workflow note:** `postFilter` hides future `pubDatetime`s from
lists in production, but `getStaticPaths` for `/posts/[slug]` only filters `draft`, so a
future‑dated post **is still built at its URL and appears in the sitemap** (verified with
a test post dated 2027‑06‑01). Filter with `postFilter` in `getStaticPaths` too, or make
this explicit in docs.

---

## 4. SEO and sharing

- **Broken OG image URLs (verified in build):**
  - `2026-11-26-myp-chemistry-periodic-table.md` → `ogImage: MYP official chemistry
    periodic table` → `<meta property="og:image" content="https://ibmc.pk/MYP%20official…">` (404).
  - `math-ai-sl-syllabus-till-2027.md.md` → same class of bug.
  - Fix: delete those `ogImage:` lines (let the generated PNG take over) or point them at
    real files; and change the CMS field to `type: image` so a path is required.
- **No `og:type`.** Layout emits `og:title/description/url/image` but never `og:type`
  (`article` on posts, `website` elsewhere), `og:site_name`, or `twitter:site`. Add them.
- **Generated OG route naming mismatch.** `src/pages/posts/[slug]/index.png.ts` builds
  paths from `slugifyStr(post.data.title)` while `PostDetails` links `og:image` to
  `slugifyStr(title)` — fine — but posts with a front‑matter `slug` differ from their
  filename, so `/posts/sat-vocabulary-affix-matching/` points at
  `/posts/sat-vocabulary-flashcards---affix-matching.png`. It happens to exist because
  the route is generated from the title; keep both sides on the *same* key
  (`post.slug`), or derive the OG route from `post.slug` too.
- **Site OG image** (`public/og_ibmcpk.jpg`) is 1424×752, **557 KB** — over the practical
  300 KB limit for link previews. Re‑export at 1200×630, q≈80 (≈60–90 KB).
- **Titles.** Site title is `IB Math Center`, but the homepage `<h1>` says `IBMC` and the
  brand is `ibmc.pk`. `SITE.title` is repeated on every page as `… | IB Math Center`; add
  a location qualifier once ("IB Math Center Lahore") for local search, since the only
  location signal today is inside `SITE.desc`.
- **`SITE.desc`** reads like an internal note ("tuition center focusing on IB subjects…")
  — rewrite as a one‑sentence value proposition with Lahore/Pakistan and the levels you
  teach; it's reused as the `<meta name="description">` default on every page.
- **`<meta name="theme-color" content="">`** is empty — remove it or set `#fbfefb`.
- **Viewport** is `width=device-width` without `initial-scale=1` — add it.
- **Canonical duplicates.** `/posts/1/` and `/posts/` both exist with self‑canonical
  URLs (and are both in the sitemap), as do every `/tags/<tag>/` and
  `/tags/<tag>/1/`. 64 URLs in the sitemap for 15 posts, ~20 of them page‑1 duplicates.
  Emit `rel=canonical` for page 1 → the tag/posts root, or don't emit the `/1/` route.
- **Sitemap**: no `lastmod`/`changefreq`. Add `serialize` using `modDatetime` for posts so
  Google can prioritise updates.
- **`robots.txt`**: fine, but the sitemap URL is derived from `SITE.website`; keep the
  Pages `--site` override in sync (see §2).

---

## 5. Performance

- **Self‑host the font.** The only third‑party render‑blocking request is Google Fonts
  (IBM Plex Mono, six weights — 400/500/600/700 + italic 400/600). Use
  `@fontsource-variable/ibm-plex-mono` (or 2 static weights + preload) to remove
  two extra DNS/TLS handshakes. The same font is fetched **at build time** by
  `src/utils/generateOgImages.tsx` from `https://www.1001fonts.com/…` — that's why builds
  fail without network; commit the two TTFs under `src/assets/fonts/` and `readFile`
  them so OG generation is deterministic and offline.
- **Images.** `public/post-img/circle-theorem.jpeg` is **803 KB for 768×1376** (served
  as‑is, no `srcset`). `public/image.png` (629 KB) and `public/image-2.png` (541 KB) are
  used in one blog post with no `alt`, no dimensions, and names that tell Google
  nothing. Move post images into `src/assets/**` and use `<Image>`/`<Picture>` from
  `astro:assets` (Astro's default `sharp` service) — automatic WebP/AVIF, width/height,
  lazy loading. Jampack currently shaves these down at build, but that masks the source
  weight; fix at the source.
- **Markdown images are raw `<img>`.** `astro:assets` does not process `![]()` in
  content collections without the `image()` helper + a rehype plugin. Either accept it
  or add `remark`/rehype‑responsive‑images style processing so CMS‑uploaded images get
  the same optimisation.
- **Search loads full metadata.** `Search.tsx` receives the whole `frontmatter` object
  (including `pubDatetime` dates, `ogImage`, tags, featured flags) via `client:load`, and
  ships the React runtime (`client.js` 135 KB raw / 44 KB gzip) for what is a text filter.
  Options: keep React but trim `searchList` to `{title, description, slug, pubDatetime}`;
  or convert to a small vanilla‑TS `Fuse` island (drops React from the bundle entirely —
  React is used *only* here and in `Card.tsx` which is a plain function component).
  Also `client:load` → `client:idle` (or `client:visible`) since search isn't above the
  fold.
- **View transitions re‑run guards.** `Header` re‑binds its hamburger listener on
  `astro:after-swap`, and `PostDetails` has ~180 lines of `is:inline` script for the
  reading progress bar, heading anchors, copy buttons, and back‑to‑top. With
  `ViewTransitions` those `is:inline` scripts run **once**; after a client‑side
  navigation the progress bar and heading links are not re‑attached correctly. Move them
  into a module script that listens to `astro:page-load`.
- **`scrollSmooth` renders `class="false"`.** `Layout.astro` writes
  `` class={`${scrollSmooth && "scroll-smooth"}`} `` — on posts it emits
  `class="scroll-smooth"`, everywhere else `class="false"` (an invalid class name, see
  the built HTML). Trivial fix with a ternary.
- **Local images in `public/` aren't fingerprinted**: `circle-theorem.jpeg` gets no cache
  busting, so a CMS re‑upload can leave stale edge/browser caches.
- **Dead weight:** `src/assets/images/AstroPaper-v3.png`/`v4.png` unused;
  `public/assets/dev.svg`, `forrest-gump-quote.webp`, `logo.png`, `logo.svg` unused;
  `Breadcrumbs` is only used on About/Join/Main. Deleting theme leftovers trims the repo
  and reduces accidental shipping.
- **CSS.** All component styles are inlined into every page (each page carries the same
  ~several‑KB `<style>` blocks from Header/Breadcrumbs/Tag/etc.). That's the Astro
  default, but consider `<style is:global>`/a single `base.css` layer for shared rules if
  page weight matters — currently the built post page is 40 KB HTML for a 700‑word post.

---

## 6. UX and content

- ~~**Join page is broken**~~ **Fixed.** `src/pages/join.md` linked
  `https://tally.so/embed/...` with literal `++` around it, sending visitors to a bare
  embed shell. It now links the public form URLs (`tally.so/r/mO6JBK`, `tally.so/r/n0vQgZ`)
  from two call-to-action buttons rendered by `JoinLayout.astro`, with the URLs in
  `LINKS` (`src/config.ts`) so editing the body in Pages CMS cannot break them. Buttons
  open in a new tab with `rel="noopener noreferrer"`; no embed script or Tally domain
  allowlisting is required.
- ~~**`SITE` still ships theme placeholders.**~~ **Done.** `SOCIALS` was 15 entries
  pointing at `github.com/satnaing/astro-paper`; it is now the four live accounts
  (Instagram, LinkedIn, YouTube, WhatsApp) plus an email entry, each with a real
  `linkTitle` (`IBMC on Instagram`, …) that becomes the `aria-label`. The WhatsApp
  number (`+92 339 999 9050`) and `ibmc.pk@gmail.com` are confirmed real.
- **Hamburger menu.** On mobile the nav is a 2×4 grid; the search and theme buttons are
  the last two cells, and the `display-none` toggle class is what hides the list. It
  works, but the class name implies styling and doubles as state; a `hidden` attribute or
  `aria-hidden` would be more robust and screen‑reader friendly.
- **Back button uses `history.length === 1`**, which is unreliable in Chrome (length is
  per‑tab). Prefer `document.referrer` or a plain link to `/posts/`.
- **Dates.** `LOCALE.langTag = ["en-EN"]` is not a valid BCP‑47 tag (the region is `GB`;
  `en-EN` falls back inconsistently — Node accepts it and formats US‑style
  `Nov 26, 2026`). Use `["en-GB"]` (or `en-PK`) for day‑month‑year dates, and consider
  displaying dates in `Asia/Karachi` so "published today" doesn't shift across the day.
- **Footer** says "&#x263E; 1448 | All rights available." — an unusual Hijri‑year
  copyright. It's intentional‑looking, but an explicit `© 2026 IB Math Center · Lahore`
  in the same line reads as a real business and pairs with the local‑SEO point above.
- **Post front‑matter `description`** is reused as meta description and card summary;
  several are 29–33 chars ("general mathematics resources") which will truncate in
  Google. Aim for 120–155 chars.

---

## 7. Suggested roadmap

| When | Work |
| --- | --- |
| This week | Bump Astro to 4.16.19, RSS 4.0.19, sitemap 3.7.6, jampack 0.35, satori 0.64; run `npm audit` again. Fix the two `ogImage:` string bugs, the `.md.md` filename, `class="false"`, and the unused `currentYear`. Replace the Tally embed URL. |
| Next | Delete `_studio.yml` + `resize-images.yml`; unify CI/preview build (Jampack or not); add a `verify` PR job (`astro check`, eslint, prettier); add Dependabot. Commit the OG fonts; self‑host IBM Plex Mono; compress the three large PNG/JPEGs and the OG jpg. |
| Then | Tag normalisation (canonical tag map + display `tagName`); `tags.min(1)`; fix future‑post `getStaticPaths` filter; canonical/`og:type`/`lastmod`; move post images to `astro:assets`; migrate the inline post scripts to `astro:page-load`; trim `searchList` and switch to `client:idle`. |
| Later | Astro 5→7 migration (`ClientRouter`, content layer), drop `@astrojs/tailwind` for Tailwind CLI when moving to Tailwind 4, and delete the remaining AstroPaper placeholder assets. |

---

## Appendix — quick reproduction notes

- Build: `astro build` succeeds locally once the OG font fetch is reachable; with the
  network blocked it fails in `fetchFonts()` (see §5).
- Verified in `dist/`: `class="false"` on every non‑post page; `og:image` 404s for the two
  string‑valued `ogImage` posts; `og:type` absent; `/posts/1/` and every
  `/tags/<t>/1/` are separate sitemap entries with self‑canonical URLs.
- Verified with a temporary 2027‑dated draft: page + sitemap entry are generated while
  the post is hidden from the index/RSS — i.e. scheduled posts are publicly reachable.

---

## Status (2026-11-30)

TL;DR items **1-5 are done** in commit `fix: address review items 1-5`.

| # | Item | Result |
| --- | --- | --- |
| 1 | Dependencies/security | Astro `4.2.1 → 4.16.19`; rss `4.0.19`, sitemap `3.5.1` (last version that works with the Astro 4 build hook), tailwind `6.0.2`, jampack `0.35`, satori `0.64`, fuse `7.5`, prettier `3.10`, eslint-plugin-astro `1.7`. Audit went from **2 critical / 30 high** to **1 critical / 7 high**; what remains has **no fix in the 4.x line** (it needs the Astro 5→7 upgrade below). |
| 2 | Tags | Canonical tag map (`src/utils/slugify.ts`) fixes casing (`iA`, `IBDP`, `Math AI`) and merges duplicates; breadcrumbs use labels; tags are required; 21 messy tags → 17 canonical ones; three posts that silently fell into `others` now have real tags. |
| 3 | Social/OG metadata | Broken `ogImage:` strings removed and the schema now rejects non-URL/non-image values; added `og:type`, `og:site_name`, `og:locale`, twitter image alt, `initial-scale=1`, theme-color pair, real descriptions, footer copyright. Generated OG images and `og:image` URLs both key on the entry slug. Sitemap got `lastmod` and lost the `/1/` duplicates; future-dated posts are no longer built/listed early. |
| 4 | Join page | Forms now open in a new tab from two call-to-action buttons (`tally.so/r/mO6JBK` for the demo, `tally.so/r/n0vQgZ` for registration), each with `target="_blank"` and `rel="noopener noreferrer"`. Embedding was dropped deliberately: it needs Tally to allowlist `ibmc.pk` and adds `widgets/embed.js` for auto-height. URLs live in `src/config.ts` (`LINKS`), not in the CMS body. Both form IDs and the `ibmc.pk@gmail.com` / WhatsApp contact details are confirmed live. |
| 5 | Hygiene/perf | Self-hosted IBM Plex Mono (runtime **and** build time — OG generation no longer needs the network); images re-encoded (803 KB → 150 KB, 557 KB → 71 KB OG, PNGs → WebP) with alt text and intrinsic dimensions; search ships fewer fields and hydrates on idle; post scripts re-bind on `astro:page-load`; dead assets and two no-op workflows removed; CI now runs `astro check` + eslint + prettier and builds via `npm run build`; `tsconfig.json` is valid JSON; `.nvmrc`/`engines` added; dev server accepts proxied preview hosts. |

Still open (the "Next/Then/Later" rows above): the Astro 5→7 migration, Tailwind 4,
pruning the unused `public/` leftovers inside `Breadcrumbs`-only layouts, and
deleting the AstroPaper default favicon in favour of a brand icon.
