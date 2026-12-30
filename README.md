# NBA2KLab redesign: functional mockup

An unofficial redesign of nba2klab.com by Kyle Semple: AI-assisted design and web development. Not affiliated with NBA2KLab.
**Start with [COMPLETION.md](COMPLETION.md)** for release status, [RELEASE.md](RELEASE.md) for the deployment checklist, and [CASE_STUDY.md](CASE_STUDY.md) for portfolio context.

See [HANDOVER.md](HANDOVER.md) for goals, domain rules, reference values and the React/TypeScript rebuild plan.

Eight pages built with React + TypeScript, plus a small API for demo accounts. Kyle directed scope, product and design decisions, reviewed AI-assisted implementation and identified defects.

**Demo accounts only.** This mockup can't reach real 2KLab accounts, so sign-in takes a display name
with no password; the same name reaches the same account. Don't enter personal information.

## Layout
- `api/`: Vercel Functions (web-standard `fetch` handlers)
  - `session`: demo sign-in / sign-out
  - `progress`: rewards progress, merged per key (newer wins)
  - `builds`: saved builds (same format as Builder share links)
  - `community`: shared builds and ratings (Premium demo accounts only)
- `data/`: verified datasets with `MANIFEST.json` (sources, counts, capture dates)
- `design/`: design tokens, original audit, early schema docs
- `legacy/`: the original static build (page sources, build scripts, verification suites), kept as a reference
- `scripts/`: data refresh scripts (`scrape_face_vc.py`)
- `web/`: the site (Home, Builds, Builder, Requirements, MyCareer, Shooting, Game Details, Dribble Lab), with unit and browser tests (see `web/README.md`)

The [Dribble Lab](web/DRIBBLE_LAB.md) adds animated controller instructions, live input overlays, stick-path practice, and optional response simulations at `/dribble-lab`.
- `lib/`: storage adapter (private Vercel Blob, conditional writes with ETag retry), sessions, validation

## Checks
CI (`.github/workflows/ci.yml`) runs typecheck, unit and API tests, the build, and the Playwright
browser tests on every pull request and on pushes to the completion branch. Not yet deployed: the Vercel settings in `vercel.json` (clean
URLs, security headers, Functions) and the real Blob integration test can only be verified once a
Vercel project and Blob store exist.

## Environment
- `BLOB_READ_WRITE_TOKEN`: set automatically when a private Blob store is connected to the project
- `SESSION_SECRET`: random string, 32+ characters (signs session cookies)
