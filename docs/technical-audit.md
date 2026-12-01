# Flowspace Technical Audit

**Audit date:** 2026-12-01  
**Baseline:** Original pre-remediation audit. Findings and evidence below describe that baseline. Current status and verification are recorded in [the remediation report](remediation-report.md).

## 1. Executive summary

At baseline, Flowspace was a runnable prototype, not a production-ready workspace product. The repository had a clear frontend/backend split and route coverage for all nine requested API domains. Baseline verification reported 2 frontend tests, 5 backend tests, and a successful production build. Current verification is summarized in the linked remediation report.

The principal baseline risks were the vulnerable development toolchain and misleadingly complete interactions. `npm audit` reported 33 affected package records: 2 critical, 1 high, 30 moderate. The two critical records were in Vitest/Tinypool test dependencies. The application has no real auth or persistence, as intended, and UI operations are demonstrations. At baseline, mock detail lookups returned unrelated sample records for unknown IDs and OpenAPI schemas were mostly inferred/untyped. Remediation status: dependency audit is now clean, route/schema validation was improved, unknown records now return 404, and additional UI/API tests pass. Authentication and persistence remain intentionally unimplemented; see the current report for residual risks.

**Baseline production readiness: Not ready.** Treat as a local demonstration only. The Vite toolchain and dev host exposure findings are now remediated; before any production launch, implement and independently review authentication, authorization, persistence, and full interaction tests.

## 2. Repository structure and setup

The repo has `frontend/` (React/Vite/TypeScript), `backend/` (FastAPI/Pydantic), `docs/`, root and backend READMEs, and a supplied mascot copied to the frontend public assets. The frontend uses a single `styles.css` with custom CSS and a Tailwind config; no Tailwind utility classes are used in the screens inspected. `zustand` is declared but unused. TanStack Query is initialized, but no screen uses query hooks. The API service facades exist, but screens import mock arrays directly.

`README.md` is stale: it says the current editor is content-editable and BlockNote is for a future phase, while `frontend/src/pages/Editor.tsx` currently renders BlockNote. It also contains corrupted punctuation in the shortcut description (`Ctrl/?+K`). Several source files show question marks in place of intended punctuation and emoji, including `WorkspaceLayout.tsx`, `Pages.tsx`, and API mock labels; inspect source encoding/content before a polish pass.

`.gitignore` excludes `.env`, `node_modules`, build output, and Python artifacts. No `.env` file or real credential was found in the reviewed tree. `VITE_*` variables are client-visible by Vite design and must never contain secrets. Remediation binds the Vite dev and preview servers to loopback and rejects an unapproved Host header.

## 3. Frontend findings

### F-01 - High: production build includes a very large deferred editor chunk

**Affected:** `frontend/src/pages/Editor.tsx`, `frontend/package.json`  
**Evidence:** `npm run build` succeeds but emits an `Editor-*.js` chunk of about 1,005 KB (about 307 KB gzip), plus BlockNote language/parser chunks; Vite warns about chunks above 500 KB. Build also warns that BlockNote imports `__serializeForClipboard`, which is not exported by the installed `prosemirror-view`.  
**Impact:** Slow editor first load and a dependency compatibility warning that could represent an editor behavior defect not caught by current tests. Lazy-loading helps the initial shell, but does not make the editor payload small.  
**Remediation:** Profile actual editor features, inspect the BlockNote/ProseMirror peer dependency tree, and evaluate compatible versions and editor code splitting. Verify paste/copy, slash menu, code blocks, and editor startup in a browser before accepting an upgrade.

### F-02 - Medium: frontend service layer is not connected to module screens

**Affected:** `frontend/src/services/*.service.ts`, `frontend/src/pages/*.tsx`, `frontend/src/app/App.tsx`  
**Evidence:** Screens import `data/mock.ts` or keep seeded React state. The service facades are not consumed by those screens. `VITE_USE_MOCKS=false` selects fetch calls, but there is no exercised end-to-end screen flow against FastAPI. `QueryClientProvider` is set up without feature queries. The service facades mostly provide list-only methods (auth only login; user/workspace/database/task only list), and `request<T>` always calls `response.json()`, which would fail for 204 responses if wired to the delete endpoints. The editor timer changes its indicator back to `Saved` without persisting the document.  
**Impact:** Switching from mock to API mode does not switch the visible product to API data; CRUD behavior does not persist across reloads. Loading/error states are largely absent.  
**Remediation:** Wire screens through typed feature hooks/services, define response types for each operation, and add contract tests against the FastAPI OpenAPI schema.

### F-03 - Medium: visible controls overstate available functionality

**Affected:** `frontend/src/layouts/WorkspaceLayout.tsx`, `frontend/src/pages/Pages.tsx`, `frontend/src/pages/Database.tsx`, `frontend/src/pages/Admin.tsx`, `frontend/src/pages/Tasks.tsx`  
**Evidence:** Search result buttons have no selection handler and show fixed rows for any query; the role/status filter selects are not bound to state; collection Filter/View and card overflow controls have no action; workspace selector/profile buttons do not open menus; dashboard task checkboxes are uncontrolled display-only inputs. Generic page collections reuse the same `pages` array for Favorites, Trash, Shared, Recent, and Quick Notes. Database entries can be added in local state, but property editing, sorting, and real property filters are absent. Task toggles work locally, but due/priority filter and sort controls are absent.  
**Impact:** Users can interpret inert controls and repeated sample content as implemented product behavior. Changes disappear when the app reloads.  
**Remediation:** Either implement each control's stated behavior against demo state and label it as a demo, or render it as non-interactive explanatory UI until implemented. Give each collection a correctly scoped mock dataset.

### F-04 - Medium: account filtering and confirmation behavior are incomplete

**Affected:** `frontend/src/pages/Admin.tsx`  
**Evidence:** Search filters by name/email, and role/status edits update the selected account in local state. The visible role and status filter dropdowns are not connected to state. Status changes apply immediately; there is no confirmation dialog. The notice does correctly say changes are demonstration-only.  
**Impact:** Account table filters do nothing and status controls do not match the requested confirmation flow. This is not real account administration.  
**Remediation:** Bind filters and add a confirmation step for the demo flow; retain prominent non-auth-provider wording. Keep the feature disabled for any real users until server authorization exists.

### F-05 - Low: dark theme and route fallback are incomplete

**Affected:** `frontend/src/styles.css`, `frontend/src/app/App.tsx`  
**Evidence:** The `.dark` rules recolor only selected shell/cards/text, leaving many white surfaces and module-specific controls unchanged. There is no not-found route, so an invalid URL renders an empty route area.  
**Impact:** Dark mode is inconsistent; invalid links are confusing.  
**Remediation:** Complete semantic color tokens across all surfaces and add an accessible not-found route.

### F-06 - Informational: browser runtime checks were not possible

**Affected:** `frontend/package.json`, all frontend routes  
**Evidence:** No browser automation dependency or connected browser tool is available in the repo/session. TypeScript compilation is performed by `npm run build`; no browser console was observed. Responsive behavior was assessed from CSS breakpoints (`950px`, `700px`) only.  
**Impact:** Runtime layout, focus behavior, console errors, and screen-reader behavior remain unverified.  
**Remediation:** Add browser-based route smoke coverage at desktop and mobile widths, including editor startup, search, dialogs, and keyboard navigation.

## 4. Backend findings

### B-01 - Medium: detail endpoints return 200 and unrelated/fabricated records for unknown IDs

**Affected:** `backend/app/api/v1/endpoints/routes.py` (`get_user`, `get_page`, `get_task`; workspace/database detail handlers)  
**Evidence:** TestClient requests for unknown user, page, workspace, task, and database IDs all returned 200. Unknown user/page/task IDs returned the first seeded sample record; workspace/database responses echo unknown IDs with seeded data.  
**Impact:** Clients cannot distinguish a missing resource from a valid one; test/demo behavior does not reflect normal REST error semantics.  
**Remediation:** Return a deterministic 404 mock error for unknown IDs, without introducing persistence.

### B-02 - Medium: response schemas and request validation are incomplete

**Affected:** `backend/app/api/v1/endpoints/routes.py`, `backend/app/schemas/*.py`  
**Evidence:** Most route return annotations are untyped dictionaries and OpenAPI response schemas are empty. Auth and attachment requests use `dict[str, Any]`; `UserResponse`, `PageResponse`, and `WorkspaceResponse` are not applied as response models. `UserStatusUpdate.status` and task status/priority are free-form strings. `EmailStr` is imported but unused.  
**Impact:** OpenAPI is not a reliable typed client contract and invalid enum/email values are accepted.  
**Remediation:** Add request/response models per operation, enums/literals for status and roles, and explicit error response models. Validate auth-shaped demo payloads while clearly retaining mock semantics.

### B-03 - Low: mock marker and error behavior are inconsistent by design but not always self-describing

**Affected:** `backend/app/api/v1/endpoints/routes.py`, `backend/app/schemas/common.py`  
**Evidence:** Most responses include `demo: true`; 204 delete responses have no body, and some response routes lack a typed `demo` field. FastAPI validation errors use standard 422 but no project error contract is documented. Mock delete routes do not mutate anything.  
**Impact:** Consumers may confuse a successful mock request with persisted change; clients have no consistent error shape.  
**Remediation:** Document mock semantics in every operation, use consistent response envelopes where a body exists, and document 204/no-persistence behavior and 422/404 examples.

### B-04 - Informational: API path coverage matches the requested domains

**Affected:** `backend/app/api/v1/endpoints/routes.py`, `backend/app/api/router.py`  
**Evidence:** OpenAPI registers 22 path templates and 37 method/path operations. All requested domains are present: Health; Auth (register/login/logout/forgot-password/me); Users; Workspaces; Pages; Blocks; Databases and rows; Tasks; Search; Attachments (presign/metadata). No duplicate backend route operation was found. Intended methods are present, including `PUT` for block replacement and `DELETE` for workspace/page/database/task. Create routes use 201; deletes use 204; invalid Pydantic payloads return 422.  
**Impact:** Contract coverage is broad, but typed responses and resource semantics still need work (B-01/B-02).  
**Remediation:** Keep this route inventory as the basis for generated client/contract tests.

## 5. Security findings

### S-01 - Critical (development/CI toolchain): vulnerable Tinypool is installed through Vitest

**Affected:** `frontend/package-lock.json`, `frontend/package.json`  
**Evidence:** Installed `vitest@2.1.9` resolves `tinypool@1.1.1`; npm audit reports Tinypool critical and affected through `<=2.1.1`. The reviewed advisories describe worker-option prototype-pollution gadgets that can lead to worker code execution. The app does not directly call Tinypool; exploitation requires a relevant prototype-pollution path / attacker-controlled worker options.  
**Impact:** Risk is in local test execution and CI/build environments where untrusted code or a prototype-pollution source is present, rather than the browser runtime. The lockfile currently installs the affected version.  
**Remediation:** Review a compatible Vitest/Tinypool upgrade path or tested override. The npm suggested Vitest 5.1.2 is a major upgrade; do not apply blindly. Pin/contain untrusted PR jobs and avoid exposing test runners.

### S-02 - Critical (conditional dev-server exposure): Vitest advisory applies to this installed major

**Affected:** `frontend/package-lock.json`, `frontend/package.json`  
**Evidence:** `vitest@2.1.9` falls in the npm-reported affected range. The GitHub advisory describes arbitrary file read and script execution when the Vitest UI server is exposed, and Windows UI/Browser Mode cases. This repo's script runs `vitest run`, does not declare `@vitest/ui`, and has no UI/Browser Mode config, so the specific UI-server path was not observed active.  
**Impact:** High impact if the vulnerable UI/Browser Mode is enabled or exposed later; current default test command narrows exposure but does not remove the vulnerable package.  
**Remediation:** Upgrade to a patched compatible Vitest line after checking Vite/Node/test compatibility; do not enable/expose UI or browser mode before then.

### S-03 - High (development dependency): Vite and its Windows editor helper are in affected ranges

**Affected:** `frontend/package.json` (`vite`), `frontend/package-lock.json`  
**Evidence:** Installed Vite is `5.4.21`; npm audit marks it high with affected Vite range `<=6.4.3` and includes a `launch-editor` Windows command handling advisory. The repo runs on Windows and starts Vite with `--host 0.0.0.0`. The editor advisory has additional preconditions involving attacker-created filenames and malicious environment/NTFS data; audit did not establish those preconditions here. npm suggests Vite 8.4.0 (major).  
**Impact:** Outdated dev-server dependency and network-bound dev server increase exposure during development; this is not evidence of a production bundle exploit.  
**Remediation:** Restrict the dev server to loopback unless LAN access is needed, and evaluate a patched Vite/plugin upgrade in a branch with build and browser smoke tests.

### S-04 - Medium: 30 moderate npm package records span router, BlockNote/Tiptap, and test tooling

**Affected:** `frontend/package-lock.json`  
**Evidence:** `npm audit --json` reports 30 moderate package records. Direct affected dependencies: `@blocknote/core`, `@blocknote/mantine`, `@blocknote/react`, `react-router-dom`. Transitive affected packages: `@tiptap/core`, `@tiptap/extension-bold`, `@tiptap/extension-bubble-menu`, `@tiptap/extension-code`, `@tiptap/extension-collaboration`, `@tiptap/extension-collaboration-cursor`, `@tiptap/extension-floating-menu`, `@tiptap/extension-gapcursor`, `@tiptap/extension-hard-break`, `@tiptap/extension-history`, `@tiptap/extension-horizontal-rule`, `@tiptap/extension-italic`, `@tiptap/extension-link`, `@tiptap/extension-paragraph`, `@tiptap/extension-strike`, `@tiptap/extension-table-cell`, `@tiptap/extension-table-header`, `@tiptap/extension-table-row`, `@tiptap/extension-text`, `@tiptap/extension-underline`, `@tiptap/react`, `@vitest/mocker`, `esbuild`, `react-router`, `uuid`, and `vite-node`. npm's package-level fixes often require major upgrades; no upgrades were applied.  
**Impact:** Vulnerable transitive code is present in the installed dependency graph. Actual exploitability varies by advisory and whether affected functionality is reachable.  
**Remediation:** Group advisories by root package, review changelogs/peer constraints, upgrade in small branches, and rerun `npm audit`, production build, unit tests, and browser flows.

### S-05 - Medium: development CORS and host settings are permissive when deployed unchanged

**Affected:** `backend/app/main.py`, `backend/app/core/config.py`, `frontend/package.json`  
**Evidence:** CORS allows credentials, all methods, and all headers; origins are configurable and default to localhost. Vite binds `0.0.0.0`. There is no auth today, so this is not currently an auth bypass; it is an unsafe default if the scaffolding is exposed or later gains cookie auth.  
**Impact:** Network-accessible development servers and overly broad production CORS can increase cross-origin exposure.  
**Remediation:** Keep development services private. For any deployment, set an exact origin allowlist and only enable credentials when required by a reviewed auth design.

### S-06 - Informational: mock auth/admin labels are clear, but they are not security controls

**Affected:** `frontend/src/pages/Auth.tsx`, `frontend/src/pages/Admin.tsx`, `backend/app/api/v1/endpoints/routes.py`  
**Evidence:** UI states that auth/account behavior is demo-only; login navigates locally, and the API returns `demo-token-not-for-authentication`. Backend endpoints have no identity verification or authorization and mock account changes are browser state only.  
**Impact:** This is acceptable for a demo when kept internal, but none of these controls protect data or enforce roles.  
**Remediation:** Preserve demo labels and do not expose private data or represent this API as authenticated. Implement and review auth/authorization before production use.

## 6. Dependency vulnerability report

Audit was run on 2026-12-01 from `frontend/` with `npm audit --json`. Summary: **33 affected package records: 2 critical, 1 high, 30 moderate, 0 low/info.** This is npm's current registry advisory snapshot and may change. `npm audit` exits nonzero as expected. No `npm audit fix` was run.

The 33 affected package names are fully enumerated in S-01 through S-04 by severity and direct/transitive status. The two critical package findings are `tinypool` (transitive, installed 1.1.1 under Vitest) and `vitest` (direct dev dependency, installed 2.1.9). The critical Tinypool record has two related reviewed advisories: [GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) and [GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr). The Vitest critical is [GHSA-5xrq-8626-4rwp](https://github.com/advisories/GHSA-5xrq-8626-4rwp). Vite's Windows `launch-editor` finding is [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm); the audit includes other Vite/launch-editor records at moderate severity too.

## 7. API contract coverage

| Domain | Coverage | Notes |
|---|---|---|
| Health | GET | Present at `/api/v1/health`. |
| Authentication | POST register/login/logout/forgot-password; GET me | Present. No reset-password endpoint was in the requested contract. Auth request bodies are generic dictionaries. |
| Users | GET list/detail; PATCH user/status | Present; status/role validation is weak. |
| Workspaces | GET list/detail; POST; PATCH; DELETE | Present. |
| Pages | GET list/detail; POST; PATCH; DELETE | Present. |
| Blocks | GET and PUT page blocks | Present. |
| Databases | GET list/detail; POST; PATCH; DELETE; GET/POST rows | Present. |
| Tasks | GET list/detail; POST; PATCH; DELETE | Present. |
| Search | GET `/search?q=` | Present; mock results do not depend on `q`. |
| Attachments | POST presign; GET metadata | Present; mock URL uses reserved `example.invalid`; request body generic. |

No missing or duplicate backend route operation was found among the requested endpoints. Response schemas are a larger gap than route count: most responses appear as untyped `{}` in generated OpenAPI. Unknown-ID detail behavior is recorded in B-01.

## 8. Testing and verification

- `frontend/npm test`: **2 passed** in 1 Vitest file (`client.test.ts` covers successful JSON and API error handling).
- `frontend/npm run build`: **passed** (TypeScript project build and Vite production build). Warnings: BlockNote/ProseMirror named export mismatch and chunks over 500 KB.
- `backend/python -m pytest -q`: **5 passed** after adding a route-registration contract check and missing-title validation test in `backend/tests/test_api.py`.
- FastAPI TestClient smoke checks: health returns 200; OpenAPI registers 22 path templates / 37 operations; invalid page creation returns 422. Unknown detail IDs currently return 200 (B-01). The route-registration test checks representative required operations, not every operation individually.
- `npm audit --json`: **33 affected package records**; nonzero exit due to findings.
- No browser console, visual viewport, accessibility tree, or interactive browser test was run. No frontend route/render tests exist.

## 9. Prioritized remediation plan

1. **Now / before sharing dev access:** restrict Vite to loopback; do not expose Vitest UI/Browser Mode; isolate CI jobs processing untrusted contributions. Upgrade vulnerable test/Vite dependencies only after compatibility review, beginning with the two critical findings and Vite high finding.
2. **Before API consumers depend on contracts:** add response schemas, typed auth/attachment inputs, enum validation, 404 behavior for missing IDs, and documented error responses. Regenerate/compare OpenAPI in CI.
3. **Before claiming modules are integrated:** connect UI modules to domain services; implement or disable inert search/filter/sort/menu controls; make local-only behavior visibly demo-only.
4. **Before production:** implement authentication, authorization, persistence, rate limits, secure attachment handling, observability, and deployment-specific CORS/secrets management. These are outside current scope and are not present.
5. **Quality:** browser-based smoke and responsive tests; keyboard/focus/modal/accessibility checks; editor paste/slash-menu tests; test account filters and database/task operations.
6. **Documentation:** correct the README editor description and punctuation, document runtime limitations and the exact mock/persistence boundary.

## 10. Production-readiness assessment

**Not production ready.** The app builds and can serve a convincing local demo, but has vulnerable development dependencies, no real auth or persistence, untyped API responses, non-semantic missing-resource behavior, incomplete integration and interactions, and no browser-level verification. Keep it on local/dev environments until prioritized fixes are reviewed. No major remediation or dependency upgrade was performed as part of this audit.
