# Amer Samman — Developer Portfolio

A static-first personal portfolio built with Next.js (App Router), TypeScript, and Tailwind CSS v4.

It includes four project case studies, an interactive Smart Plant hardware explorer, a OneTap rewards
simulator, and a simulated terminal for browsing the portfolio from the keyboard.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server at http://localhost:3000 |
| `npm run build` | Static export to `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Vitest unit and component tests |
| `npm run check` | All of the above, in order |

Requires Node 20.9+ (developed on Node 24).

## Updating content

All copy lives in typed files under `src/content/`. The website, the `/resume` page, and the terminal's
filesystem all read from them, so a change in one place shows up everywhere.

| To change… | Edit |
|---|---|
| Name, hero copy, email, Linktree, extra links | `src/content/site.ts` |
| Experience, education, leadership, skills, About | `src/content/experience.ts` |
| Projects and case studies | `src/content/projects.ts` |
| Resume PDF | Replace `public/resume.pdf` (same filename) |

- **Phone number:** stored in `site.contact.phone` but hidden. Set `showPhone: true` to display it.
- **LinkedIn or other links:** add `{ label, href }` entries to `site.contact.extra`.
- **Case-study visuals:** a section's `visual` key maps to a component in
  `src/components/projects/ProjectVisual.tsx`.
- **Project status:** `status.kind` (`implemented`, `hackathon`, `prototype`, `in-development`,
  `concept`) sets the badge. The `breakdown` field drives each case study's "What's real" panel.

## Interactive modules

Each module's logic is separate from its UI and has its own tests:

- `src/lib/terminal/`: simulated read-only filesystem, an allowlisted command table, tab completion,
  and history. No `eval`, no network calls, no host access. `open` only reaches allowlisted
  destinations.
- `src/lib/onetap/rewards.ts`: rewards engine over fictional cards (caps, network acceptance, credit
  limits, deterministic tie-breaker).
- `src/lib/smart-plant/model.ts`: component metadata, seeded demo readings, threshold logic. It is
  never connected to hardware.

## Deployment

The site is a static export (`output: "export"`): `npm run build` writes plain HTML, CSS, and JS to
`out/`, which any static host can serve. There is no Node server, so `next start` is not used.

### GitHub Pages (current setup)

`.github/workflows/deploy.yml` lints, typechecks, tests, builds, and deploys on every push to `main`
(or run it by hand from the Actions tab). The site is served at
`https://amersamman.github.io/amer-portfolio/`.

One-time setup: in the repo, go to **Settings → Pages → Build and deployment** and set **Source** to
**GitHub Actions**.

The workflow sets two variables from the Pages configuration:

| Variable | Value on Pages | Purpose |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | `/amer-portfolio` | Path prefix for every route and asset |
| `NEXT_PUBLIC_SITE_URL` | `https://amersamman.github.io/amer-portfolio` | Canonical URLs, sitemap, absolute Open Graph image URLs |

Locally both are unset, so `npm run dev` serves from `/`. To reproduce the Pages build:

```sh
NEXT_PUBLIC_BASE_PATH=/amer-portfolio NEXT_PUBLIC_SITE_URL=https://amersamman.github.io/amer-portfolio npm run build
```

Links go through `next/link` or the router, which add the base path automatically. A plain `href` to a
file in `public/` must be prefixed with `basePath` from `src/content/site.ts` (see `site.resumePdf`).

If you move to a custom domain or a `<user>.github.io` repo, the workflow picks up the new base path
and URL with no code changes.

### Other hosts

Upload `out/` anywhere static. Set `NEXT_PUBLIC_SITE_URL` to the production URL (no trailing slash) to
turn on canonical URLs and sitemap entries; without it they are left out rather than pointing at a
placeholder. Set `NEXT_PUBLIC_BASE_PATH` only if the site is served under a subpath.

After deploying, check `/`, each `/projects/<slug>`, `/resume`, `/resume.pdf`, `/sitemap.xml`, and
`/opengraph-image`.
