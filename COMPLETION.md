# 2KLabRedesign — release completion

## Objective
Bring the existing unofficial, independently designed NBA2KLab functional mockup to a tested, deployment-ready state. Keep work on `release/2klab-completion`; preserve main, existing functionality, design, and domain rules.

## Start here
Read README.md, HANDOVER.md (especially sections 5, 8, 9, 13–15), web/DRIBBLE_LAB.md, and the latest CI results. The base is merged PR #8, commit 85c1f5d756131e3bc8fced76b0bdc2bd34ce1e38.

## Completion checklist
- [ ] Audit all eight pages, responsiveness, keyboard accessibility, navigation and existing functions.
- [ ] Verify account isolation, persistence, session and API security; address reproducible defects with regression tests.
- [ ] Verify real private Vercel Blob integration (not-found, ETag, read-after-write, concurrency); credentials needed. Confirm deployment headers, clean URLs, security, rate limits and demo-only positioning.
- [ ] Exercise Dribble Lab with physical USB/Bluetooth controllers; synthetic tests are not physical-device proof.
- [ ] Review additional features in HANDOVER.md section 11. Separate launch blockers from optional work; no premium data scraping, fabricated data or unauthorized assets.
- [ ] Run typecheck, unit/API, production build and desktop/mobile Playwright tests. Audit dependencies.
- [ ] Finalize README, case study and release handoff, with pass/fail/skip evidence and remaining decisions.

## Current checkpoint
- Original combined PR #8: 56 unit/API tests passed, 105 browser tests passed, 4 real-Blob tests and 1 device-specific browser test skipped.
- Baseline on Node 22.24.0: 56 passing, 4 Blob tests skipped; production build passed.
- First defect found: `lib/http.js` compared URL hosts rather than full origins. Regression assertion in `web/test/api.test.mjs` that an HTTPS Origin against the HTTP test URL returns 403 initially returned 200. The local fix compares `new URL(o).origin === new URL(request.url).origin`. Full unit/API suite (56 passing, 4 skipped) and production build passed after the fix. Code change is local only; obtain explicit push authorization before publishing it.
- Existing security protections documented and tested locally: demo-only labels, CSP/noindex, 30-day sessions, strict JSON writes, account-name collisions. Verify on actual Vercel hosting rather than reimplementing blindly.
- External gates: authorized Blob token, session secret and Vercel project; physical controllers; owner decisions on rate limiting and moderation. No deployment, paid resources, cloud credentials or production changes without explicit approval.

## Working method
Use repository evidence, small tested changes, and this checkpoint instead of older chat history. Update the checklist as evidence becomes available. Finish with a concise readiness report and explicit gaps. Do not claim production verification from local or synthetic tests.
