# Flowspace browser verification

**Date:** 2026-12-01  
**Branch:** `feature/flowspace-browser-verification`  
**Browser:** Microsoft Edge 158.0.4370.45 via Playwright Chromium channel `msedge`  
**Mode:** Production build served by Vite Preview on loopback. The test command rebuilds first.

## Results

The final Playwright suite passed **8 tests** in Edge:

- Opened a page from the dashboard, edited rich text, confirmed local draft state, reloaded, and confirmed draft and favorite state restored.
- Used the slash menu to create a heading, bullet list item, checklist item, and code block, then typed into each block.
- Checked the editor at 1440×900, 768×1024, and 390×844.
- Checked dashboard, tasks, database, and account administration routes at those same widths; no document-level horizontal overflow remained.
- Collected page errors, console errors, and HTTP responses with status 400 or higher during editor navigation. The successful run recorded none.

## Automated checks

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test`: 5 files, 12 tests passed. Vitest explicitly excludes the Playwright E2E directory.
- `npm run build`: passed. Vite still warns that the editor JS chunk is over 500 KB.
- `npm run test:e2e`: production build plus 8 Edge tests passed.
- `npm audit`: 0 vulnerabilities.
- `python -m pytest -q`: 9 backend tests passed; `python -m compileall -q app tests`: passed. Backend code was unchanged in this phase.

The browser verifies the editor's rich-text interaction in Edge. It does not verify cross-device/browser compatibility or all BlockNote features (for example, clipboard paste, drag/drop, comments, and every menu command).

## Findings and fixes

1. **Missing favicon request (fixed).** Opening the app caused an HTTP 404 for `/favicon.ico`. The HTML now uses the existing Flowspace mascot at `/assets/mascot.png`; no branding asset was replaced.
2. **Tablet database toolbar overflow (fixed).** At 768 px, the database page extended to 878 px because the filter controls stayed on one row. Reproduction: open `/databases` at a 768×1024 viewport. The toolbar now wraps below 950 px. Regression coverage confirms no page-level horizontal overflow.
3. **Editor cold-load delay (observed, not treated as a reliable production timing).** A development-server run spent roughly 22 seconds in the complete first edit/persist/reload scenario while Vite compiled the editor's large dependency graph. This is end-to-end scenario time, not an isolated editor-load measurement. The production build is now used for repeatable browser tests; the editor chunk remains large, so a dedicated performance budget and real-user measurement are still recommended.

## Reproduction

Install frontend dependencies and ensure Microsoft Edge is installed. From `frontend/`, run:

```powershell
npm run test:e2e
```

This builds the frontend, serves the production output locally, and runs Playwright against Edge. The suite does not install or download another browser.
