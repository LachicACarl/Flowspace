# Repository Branching and CI

## Repository structure

Flowspace is a monorepo with a React, Vite, and TypeScript frontend in `frontend/`, a FastAPI demo API in `backend/`, and project notes in `docs/`. The API and workspace data are demonstration-only.

## Branches and changes

- `main` is the stable integration branch.
- Use `feature/<short-description>` for new user-facing work and `fix/<short-description>` for fixes.
- Push work to its feature branch and open a pull request targeting `main`.
- Wait for required CI jobs and independent review. Resolve review conversations before merging.
- Do not force-push shared branches. Keep the mascot feature branch available through review.

## CI pipeline

`.github/workflows/ci.yml` runs for pull requests targeting `main`, pushes to `main`, and manual dispatch. The `frontend` job uses Node.js 22 and `npm ci`, then runs lint, TypeScript checking, Vitest, a production build, `npm audit`, and the Playwright suite using bundled Chromium on hosted Linux. Local browser verification continues to use Edge through the same Playwright configuration. The `backend` job uses Python 3.12, installs `backend/requirements.txt`, runs pytest, and compiles the application and tests.

Both jobs use read-only repository permissions. The browser job uses the existing Playwright configuration and runs with one worker to reduce browser flakiness on hosted runners. The app has no secrets configured in CI. Chromium is installed without apt system-dependency installation because Ubuntu package mirror timeouts blocked the initial Edge setup.

## Required checks and branch protection

GitHub branch protection is enabled on `main`. It requires pull requests, one independent approval, the `frontend` and `backend` checks, and resolved conversations. Stale reviews are dismissed, administrators are included, and force pushes and branch deletion are disabled. The up-to-date requirement is off. GitHub rejected a push-restriction allow-list because this is a personal repository; requiring pull requests still blocks direct branch updates.

## Mascot feature pull request

The mascot work remains on `feature/flowspace-mascot-idle-animation` for independent review. The draft pull request is [#1](https://github.com/LachicACarl/Flowspace/pull/1), targeting `main`. Live check status and review limitations are recorded in [the final repository review](flowspace-main-branch-and-ci-review.md). It is not merged automatically.
