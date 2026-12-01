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

`.github/workflows/ci.yml` runs for pull requests targeting `main`, pushes to `main`, and manual dispatch. The `frontend` job uses Node.js 22 and `npm ci`, then runs lint, TypeScript checking, Vitest, a production build, `npm audit`, and the Playwright suite in Microsoft Edge. The `backend` job uses Python 3.12, installs `backend/requirements.txt`, runs pytest, and compiles the application and tests.

Both jobs use read-only repository permissions. The browser job uses the existing Playwright configuration and runs with one worker to reduce browser flakiness on hosted runners. The app has no secrets configured in CI.

## Required checks and branch protection

The intended required check contexts are `frontend` and `backend`. `main` should require pull requests, one independent approval, passing checks, resolved conversations, and disallow force pushes and branch deletion. The effective settings and permission limitations are recorded in `docs/flowspace-main-branch-and-ci-review.md` after repository configuration is verified.

## Mascot feature pull request

The mascot work remains on `feature/flowspace-mascot-idle-animation` for independent review. Its pull request reference and live check status are recorded in [the final repository review](flowspace-main-branch-and-ci-review.md) after creation. It is not merged automatically.
