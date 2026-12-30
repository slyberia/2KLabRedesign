# 2KLabRedesign — portfolio case study

**Kyle Semple · AI-assisted product design and web development**

An independently designed, unofficial functional concept for an NBA 2K reference and training website. Not affiliated with or approved by NBA2KLab, the NBA, 2K or Take-Two. Kyle directed the product scope and design, reviewed the implementation and identified defects; AI coding tools helped implement and verify it.

## Problem

Players need to compare attribute thresholds, badges, animations and build options without repeatedly navigating separate reference pages. The original audit identified fragmented search and navigation, inconsistent hierarchy, mobile layout friction and duplicated logic in the first static prototype.

## Reasoning

A useful redesign should do more than reskin a table. The core experience is moving from a requirement to a build decision, then back to the underlying evidence. The interface separates factual source data from estimates, snapshots and training simulations. A shared domain model ensures every view calculates results using the same rules.

## Implementation

- Eight responsive React/TypeScript pages: Home, Builds, Builder, Requirements, MyCareer, Shooting, Game Details and Dribble Lab.
- Shared rule engine for height gates, attribute thresholds, badge tiers, co-unlocks, takeovers and progression.
- Searchable, shareable build and reference views; URL parameters preserve a specific build or comparison.
- Demo-only accounts, saved builds, community publishing/ratings and rewards progress. The local API mirrors the intended Vercel Functions contract, with a private Blob storage adapter and conditional writes.
- Dribble Lab: thirty source-linked input lessons, original controller illustrations, pointer input, practice recording and replay, live browser gamepad input, and optional sensitivity, dead-zone, drift and delay **simulations**. It does not measure in-game latency or validate in-game success.
- Release hardening: strict same-origin JSON requests, byte limits, dataset-backed validation, first-write conflict handling, account-scoped progress synchronization, and refreshed audited dependencies.

## Verification

The original combined feature PR #8 passed 56 domain/API tests and 105 desktop/mobile browser tests; four real-Blob tests and one device-specific browser test were skipped. The December 29 release baseline adds five API tests (61 passing, four skipped locally), including concurrent first writes and two-account isolation. TypeScript and the production build pass, and both package dependency audits return zero findings. Local HTTP smoke tests verify all eight clean routes, security headers, bundled assets and representative demo API operations. The release branch [passed its GitHub Actions run](https://github.com/slyberia/2KLabRedesign/actions/runs/52682221018): 61 unit/API tests and 107 desktop/mobile browser tests, with four real-Blob tests and one device-specific browser test skipped. See [COMPLETION.md](COMPLETION.md) for details.

## Result

The concept consolidates research, build comparison, progression tracking and controller practice into one coherent site. It demonstrates product direction, client/server contracts, domain modeling, test-led development and release governance. The implementation is not evidence of a live production deployment, real controller compatibility or authenticated private user accounts.

## Remaining decisions

Before broad public access: authorize a Vercel preview and private test Blob store; validate real storage, headers and account flows; exercise physical controllers; select rate limiting and moderation policies. Rebounding spray charts, deeper guides and a jumpshot recommender are optional follow-on projects requiring authorized factual sources, not launch blockers. See [data provenance](data/MANIFEST.json) and [deployment gates](RELEASE.md).
