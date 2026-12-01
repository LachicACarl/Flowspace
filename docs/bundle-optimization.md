# Flowspace bundle optimization

**Date:** 2026-12-01  
**Branch:** `feature/flowspace-browser-verification`  
**Build command:** `npm run build` (Vite 6.4.6; minified build output, before gzip figures shown by Vite)

## Measurements

| Output | Before | After | Change |
|---|---:|---:|---:|
| Main application JS entry | 273.98 KB / 84.69 KB gzip | 254.91 KB / 80.71 KB gzip | −19.07 KB / −3.98 KB gzip |
| Editor JS entry | 1,388.48 KB / 415.15 KB gzip | 1,388.48 KB / 415.15 KB gzip | No change |
| Editor CSS | 215.67 KB / 34.25 KB gzip | 213.83 KB / 33.88 KB gzip | −1.84 KB / −0.37 KB gzip |
| Additional local Inter font assets | 18 files, about 355.45 KB emitted | 0 | Removed from the build |

Vite emits separate lazy route chunks after the change: Tasks 4.10 KB (1.53 KB gzip), Database 8.07 KB (2.65 KB gzip), and Admin 7.72 KB (2.45 KB gzip). These screens no longer need to be part of the route entry. The editor route itself was already lazy-loaded before this work.

The font import was unnecessary for the current visual theme: Flowspace applies DM Sans to the BlockNote container. Removing BlockNote's bundled Inter CSS eliminated its local Inter font files without removing editor styles. The emitted font-file total describes build artifacts; browser transfer depends on which face/weight the browser actually requests.

## Dependency analysis

The editor chunk is composed primarily of BlockNote's editor stack. A module-size report found large contributions from Yjs (about 272 KB rendered), ProseMirror View (250 KB), Tiptap core (186 KB), ProseMirror Model (125 KB), HTML parsing (about 113 KB each for parse5 parser and tokenizer), and BlockNote core modules (about 113 KB and 97 KB). BlockNote uses this stack for its editor functionality, HTML conversion, block interactions, and extension support. Removing these imports or substituting a reduced schema without feature-level compatibility work would risk editor behavior, so they remain.

The emoji picker data is emitted as separate chunks (`native` and `module`) and is not folded into the main editor JS chunk. This phase retained it and all default BlockNote capabilities.

## Code splitting decisions

- Kept the editor behind a route-level dynamic import.
- Added route-level dynamic imports for Tasks, Database, and Admin with a visible loading status.
- Removed the redundant local BlockNote Inter font import.
- Tried vendor-level manual chunks for Tiptap, ProseMirror, Yjs, and HTML parsing. Although the named editor entry became smaller, its required chunk set grew in compressed size and some editor chunks were pulled into the app entry. That configuration was discarded; no unsupported manual chunk strategy remains.

## Remaining limitation

The minified editor JS entry remains **1,388.48 KB**, above Vite's 500 KB warning threshold. Its gzip size is 415.15 KB. The application entry is modestly smaller, and unused local font assets are gone, but the editor payload itself has not been reduced. Preserve all BlockNote features while optimizing further by profiling a production build in a browser, checking whether optional extension families can be loaded on demand, and measuring the complete editor route's transferred bytes and interaction latency. Any extension changes must rerun the browser checks for headings, lists, checklists, code blocks, slash menus, paste, and persistence.
