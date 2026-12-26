# Amer Samman — Developer Portfolio

A static-first personal portfolio built with Next.js (App Router), TypeScript, and Tailwind CSS v4.

It includes four project case studies, an interactive Smart Plant hardware explorer, a OneTap rewards
simulator, and a simulated terminal for browsing the portfolio from the keyboard.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server at http://localhost:3000 |
| `npm run build` / `npm start` | Production build and server |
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

The site is fully static, so any Next.js host works (Vercel, Netlify, or `next start` behind a proxy).

1. Set `NEXT_PUBLIC_SITE_URL` to the production origin, e.g. `https://example.com`. This turns on
   canonical URLs, sitemap entries, and absolute Open Graph image URLs. Without it, those are left out
   rather than pointing at a placeholder.
2. `npm run build`
3. After deploying, check `/`, each `/projects/<slug>`, `/resume`, `/resume.pdf`, `/sitemap.xml`,
   `/robots.txt`, and `/opengraph-image`.
