# Flowspace Next Development Roadmap

**Status checked:** 2026-12-02
**Scope:** Planning only. No Supabase, database, R2, or production integration is implemented by this document.

## Current Verified Project Status

- Repository: private `LachicACarl/Flowspace`; `origin/main` includes PR #1 merge commit `cb240d893b7aef4b70835b5c8a15fab4c514fade` (`cb240d8`).
- Current checkout: `feature/flowspace-mascot-idle-animation` at `3ff5e6f` (the roadmap preservation commit). This branch contains the mascot feature and the preserved roadmap. Its worktree was clean before this update. The checked-out feature branch has not been synchronized to the merge commit.
- Mascot PR [#1](https://github.com/LachicACarl/Flowspace/pull/1) is merged into `main`. The merge commit is an ancestor of `origin/main`.
- Local `main` remains at `2272ca4`, while `origin/main` is at `cb240d8`; local `main` is therefore behind and does not yet contain the merge. Post-merge verification on a synchronized local `main` has not been recorded here. No changes were pushed as part of the roadmap work.
- The repository CI workflow validates frontend lint, typecheck, unit tests, build, audit, Playwright, backend pytest, and Python compilation. Hosted browser tests use bundled Chromium; local Playwright verification uses Edge.

## Completed Features

Verified in the source tree, while distinguishing demo behavior from production behavior:

- React/Vite/TypeScript application with workspace navigation and dashboard, pages/editor, tasks, databases, search, authentication UI, and account administration UI.
- BlockNote editor interactions for text, headings, lists, checklists, and code blocks; browser tests cover editor and responsive routes.
- Mascot component, accessible reduced-motion animation, responsive placements, and failed-image fallback were merged into `main` in PR #1 at `cb240d8`.
- FastAPI application exposes versioned route contracts with Pydantic request/response schemas and tests. The current endpoint implementation explicitly marks demo behavior.
- Lint, typecheck, unit, browser, build, audit, backend test, and Python compilation commands are available and included in CI.

## Mock-Only or Incomplete Features

These findings are visible in the current source and [architecture notes](architecture.md). The mascot merge does not change these implementation gaps:

- **Authentication:** `frontend/src/services/auth.service.ts` returns demo results; the backend auth endpoints in `backend/app/api/v1/endpoints/routes.py` do not create users or sessions. A demo token is not a credential. Password reset and logout do not change account state.
- **Authorization and membership:** No verified identity, workspace membership enforcement, or permission checks exist. The account-admin UI and “Super Admin” demo role are not security controls.
- **Persistence:** Backend route data is held in Python module-level lists. The editor in `frontend/src/pages/Editor.tsx` stores drafts and favorites in browser `localStorage`; the page/editor is not persisted through the API. Task, database, account, and workspace changes use in-memory mock state.
- **Databases:** The UI offers table, board, and list presentations for a fixed demo dataset. Database rows and properties are not durably stored; user-defined typed properties and view definitions are incomplete.
- **Attachments:** The attachment service returns an `example.invalid` demo upload URL. There is no object storage integration.
- **Infrastructure:** No application database migrations, Supabase project/configuration, Cloudflare R2 integration, production deployment workflow, or tested backup/restore process is present in the inspected repository.

## Prioritized Implementation Phases

Keep the current demo mode available during migration so existing screens remain usable. PR #1 has been merged; complete Phase 0's local synchronization and post-merge verification before starting implementation work.

### Phase 0 - Merge and establish the implementation baseline

**Status:** PR #1 has been merged at `cb240d8`. `origin/main` contains that commit; local `main` is still at `2272ca4` and requires a safe fast-forward after confirming a clean worktree.

**Work:** Fetch and fast-forward local `main` only after confirming a clean worktree. Confirm it equals `origin/main`, then run the post-merge verification suite from the project instructions. Record the exact main commit and CI run used as the implementation baseline. Do not use the unsynchronized feature checkout as the production baseline.

**Acceptance:** PR is merged by an authorized reviewer; local `main` equals `origin/main` at or after `cb240d8`; required CI checks pass; no uncommitted changes are lost.

### Phase 1 - Decide trust boundaries and create isolated environments

**Work:** Decide the session model (SPA Supabase JS session versus a backend-for-frontend with HttpOnly cookies), backend data-access path, JWT issuer/audience, workspace role capabilities, invite lifecycle, data retention, and recovery objectives. Create isolated local/development, staging, and production Supabase projects only when implementation is approved. Document redirect URLs, allowed origins, secret ownership, migration ownership, and rollback procedure.

**Security gate:** Browser `VITE_*` settings may contain only public project URL/publishable key. Supabase secret/service credentials, database passwords, JWT signing material, and R2 credentials stay in server-side secret storage. Do not reuse production credentials in local or CI environments.

**Acceptance:** A reviewed threat model and environment matrix exist; no secret appears in the frontend bundle or repository; demo mode can still start without production credentials.

### Phase 2 - Supabase Auth and request identity

**Work:** Implement sign-up, sign-in, sign-out, email confirmation, password recovery/reset, session restoration, and expired-session handling. Replace demo-only success messages with real outcomes in real-auth mode while retaining explicit demo behavior. FastAPI must validate bearer JWT signature and claims (`iss`, `aud`, `exp`, `sub`, and key id), account for key rotation, and establish a request-scoped principal. Never accept a client-supplied `user_id`, role, or membership as authority.

**Dependency:** Phase 1 decisions. Auth identity must be available before protected workspace data is exposed.

**Acceptance:** Auth integration tests cover valid, expired, malformed, wrong-issuer/audience, and revoked/disabled-user cases; UI tests cover confirmation and recovery states; protected API endpoints reject missing/invalid credentials with 401. Keep mock login isolated and clearly labeled.

### Phase 3 - PostgreSQL schema, migrations, and Row Level Security

**Work:** Add reviewed, forward-only SQL migrations and a local Supabase development/test setup. Start with `profiles`, `workspaces`, `workspace_members`, `pages`, `page_blocks`, per-user page state, databases, properties, rows/cells, tasks, and attachment metadata. Use UUID identities, foreign keys, unique/check constraints, workspace-aware composite relationships, indexes, timestamps, and explicit soft-delete/version fields where product behavior needs them. Keep Auth credentials in Supabase Auth.

Enable RLS on every exposed application table; revoke broad/default grants; add operation-specific policies. Implement owner/admin/editor/viewer permissions from the authenticated identity and current membership. Include `USING` and `WITH CHECK` rules and safe membership helpers if needed. RLS is mandatory even when FastAPI also authorizes requests.

**Dependency:** Phase 2 identity contract; migrations and RLS must be in place before real content CRUD is exposed.

**Acceptance:** Migration apply/reapply and rollback procedures are documented and CI-tested. pgTAP or equivalent tests prove anonymous denial, member access, viewer read-only, editor writes, admin/owner boundaries, removed-member denial, and cross-workspace isolation for every table. No service-role credential is used by browser requests.

### Phase 4 - Workspace membership and permissions

**Work:** Implement workspace creation, membership listing, invitations, accept/expire/revoke flows, role changes, removal, and ownership transfer. Enforce the capability matrix in the API and RLS, not only in UI controls. Audit role changes and invite lifecycle events. The current demo account-management screen is not a substitute for workspace membership administration.

**Dependency:** Phases 2-3.

**Acceptance:** Multi-user tests prove members see only permitted workspaces; viewers cannot mutate; editors cannot manage members; only authorized owners can transfer or delete a workspace. Guessing resource IDs grants no access.

### Phase 5 - Page and BlockNote persistence

**Work:** Move page list/get/create/update/delete and block read/write from mocks/localStorage to authenticated API operations. Persist structured BlockNote JSON with an explicit document schema version; validate block types, nesting, and payload size on the server. Save page metadata and block content atomically. Add optimistic concurrency using a version/ETag to avoid silent lost updates. Keep local drafts only as an explicit recovery/offline aid and reconcile them with server versions.

**Dependency:** Phases 2-4 and passing RLS tests.

**Acceptance:** A user can edit, reload, and retrieve content from a second session; save indicators reflect server commit; network errors preserve recoverable edits; stale concurrent saves return a conflict and do not overwrite newer content; access tests cover parent/child workspace boundaries and soft deletion/trash behavior.

### Phase 6 - Task persistence and database views/properties

**Work:** Persist tasks, status, priority, due date, assignee, and workspace/page relations. Then persist database definitions, typed property definitions, row ordering, values, and user view configuration (table/board/list, filters, sorts, grouping). Validate property values server-side; use safe JSON values rather than constructing SQL identifiers from client input. Define rename/delete/conversion behavior for properties before exposing those controls.

**Dependency:** Phases 2-5 (workspace context and consistent content authorization).

**Acceptance:** Mutations survive reload and multiple sessions; assignees must be active workspace members; property type validation and conversion tests pass; filters/sorts/grouping are stable and scoped to authorized rows; deletion and restore semantics are tested.

### Phase 7 - Cloudflare R2 attachments

**Work:** Add authenticated backend-issued short-lived upload/download URLs, generated object keys, attachment metadata, and delete lifecycle. Enforce workspace/page authorization before signing. Validate size, MIME type, extension, and checksum; decide on malware scanning and quotas. Configure private buckets and narrowly scoped CORS. Treat R2 authorization separately from Postgres RLS: an object URL is a bearer capability and must have short expiry and constrained object scope.

**Dependency:** Phases 2-4 and attachment metadata schema from Phase 3.

**Acceptance:** Unauthorized users cannot obtain signed URLs or fetch other workspace objects; upload constraints are enforced server-side; expired URLs fail; deletion removes/queues object and metadata consistently; secrets never reach browser bundles or logs; lifecycle and object-backup behavior are tested.

### Phase 8 - Production deployment, observability, and recovery

**Work:** Select hosting for static frontend and FastAPI API; configure TLS, domains, CORS, CSP, rate limits, health checks, secret rotation, structured redacted logs, error monitoring, and staging promotion. Run migrations as a reviewed deployment step with rollback/forward-fix plans. Define PostgreSQL backup/PITR retention and separately protect R2 objects/metadata; database backups do not automatically establish R2 recoverability. Perform restore drills and record RPO/RTO.

**Dependency:** Phases 1-7; do not call the app production ready before access-control tests and restore drills pass.

**Acceptance:** Staging smoke/E2E tests pass; production secrets are isolated; failed deploy/migration recovery is practiced; PostgreSQL plus R2 restore is demonstrated within agreed RPO/RTO; monitoring and incident ownership are assigned.

## Cross-Cutting Testing and Release Gates

- Keep lint, typecheck, unit tests, build, dependency audit, Playwright, backend tests, and compilation in required CI.
- Add local Supabase integration tests for Auth, API authorization, migrations, and RLS. Seed deterministic test users/roles; never use production data in tests.
- Include deny-path assertions for anonymous users, cross-workspace IDs, invalid role changes, stale writes, oversized content/uploads, expired signed URLs, and removed memberships.
- Test migration upgrade from the previous production schema and test data/object restore together.
- Keep `VITE_USE_MOCKS` as explicit demo configuration. Acceptance tests for real mode must prove API/server persistence rather than pass through mock data.
- Add rate limits and abuse controls for auth, invite, search, and signed URL issuance before public launch.

## Risks and Unresolved Decisions

1. **Local baseline is not synchronized.** PR #1 is merged and `origin/main` includes `cb240d8`, but local `main` remains at `2272ca4`. Fast-forward and complete post-merge verification before implementation work begins. The current feature checkout remains a separate local branch and is not itself the merged `main` baseline.
2. **Session storage:** SPA-managed tokens versus BFF HttpOnly cookies changes XSS/CSRF tradeoffs and deployment topology.
3. **API database access:** The existing design proposes forwarding the verified user JWT through FastAPI to Supabase's data API. Confirm this versus direct database access with transaction-local identity context; never use a shared mutable global client or unscoped service key.
4. **Workspace roles:** Confirm guest/member roles, invite lifecycle, admin scope, ownership transfer, and what happens to data after membership removal or user deletion.
5. **Editor behavior:** Decide whether full-document JSON or normalized per-block records are canonical, how schema upgrades work, conflict UX, size limits, and whether real-time collaboration is in scope.
6. **Deletion and compliance:** Define page trash retention, permanent deletion, account export/deletion, audit retention, and backup expiry before production data is stored.
7. **Database model:** Agree supported property types, option/value schema, formulas/relations/rollups, view persistence, and safe conversion semantics.
8. **R2 operations:** Select region, bucket policy, quotas, signed URL TTLs, scanning, lifecycle, and object backup/restore ownership.
9. **Operations:** Hosting provider, production domain, email delivery, data residency, monitoring, cost limits, service-level goals, and backup plan are undecided.
10. **Bundle warning:** BlockNote's approximately 1,388 KB chunk remains a known issue; it is excluded from this roadmap's implementation scope and should be separately prioritized after persistence work is scoped.

## Recommended Next Milestone

Safely fast-forward local `main` to `origin/main` at `cb240d8` and complete the post-merge verification suite. Once that baseline is recorded, the next implementation milestone should be a reviewed environment/threat-boundary decision (Phase 1), followed by an isolated local Supabase setup and Auth/JWT prototype. Do not start persistence endpoints until the schema, RLS policies, and deny-path tests are ready.
