# IBMC.pk

Website for **IB Math Center, Lahore** — tuition for IB MYP/DP maths, A Level
sciences and the digital SAT, plus a free subject resource bank.

Built with [Astro](https://astro.build) (static output) and styled with
Tailwind. Content is edited in [Pages CMS](https://pagescms.org) from
`.pages.yml`; every save commits Markdown to this repository and triggers a
GitHub Pages deploy.

## Editing content

- Posts live in `src/content/blog/` (Markdown + frontmatter).
- About/Join live in `src/pages/`.
- `.pages.yml` defines the CMS fields. `slug` is reserved by Astro, so it is
  read from frontmatter but not declared in `src/content/config.ts`.
- Tags are matched case-insensitively and displayed via the canonical map in
  `src/utils/slugify.ts` (so `iA`, `IBDP` and `Math AI` keep their casing).

## Local development

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # astro build + jampack
npm run preview
npm run lint       # eslint
npm run format     # prettier --write
npm run format:check
npx astro check    # types
```

Node 20.10+ is required (see `.nvmrc`).

## Deployment

`.github/workflows/astro.yml` builds and deploys to GitHub Pages on every push
to `main`. It runs `astro check`, `eslint` and `prettier --check` before
building with `npm run build`, so the deployed output (including Jampack) always
matches a local build. `site`/`base` come from the Pages action.

## Credits

Theme based on [AstroPaper](https://github.com/satnaing/astro-paper) by
Sat Naing and contributors, MIT licensed (see `LICENSE`). Fonts: IBM Plex Mono,
SIL Open Font License (`public/fonts/OFL.txt`).

A detailed review of outstanding improvements lives in
[`docs/repo-review-2026-11.md`](docs/repo-review-2026-11.md).
