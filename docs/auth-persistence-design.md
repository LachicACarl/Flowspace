# Flowspace authentication and persistence design

**Status:** Proposed design only. No Supabase project, keys, SDK, schema, or real authentication was connected or implemented in this phase.  
**Scope:** Supabase Auth, PostgreSQL persistence, workspace authorization, RLS, FastAPI authorization, and file storage.

## 1. Goals and boundaries

Replace the current mock boundary in stages while retaining its local demo mode. Every persisted object must belong to a workspace and every data access must be authorized for the caller. Keep identity management in Supabase Auth, workspace roles in application-owned tables, and database authorization in Postgres RLS. FastAPI remains the application API boundary for existing frontend services.

The public browser may contain the Supabase project URL and publishable key. It must never contain a Supabase secret/service key, database password, JWT signing key, or any other server credential. Vite `VITE_*` values are public build configuration.

Supabase Auth manages identities and issues/refreshes JWTs; its `auth` schema is not the application's exposed profile API. Link application records to the Auth user UUID, but store workspace-specific profile data in Flowspace tables. [Supabase Auth architecture](https://supabase.com/docs/guides/auth/architecture)

## 2. Request and trust flow

1. The React client uses the official Supabase JS client for sign-up, sign-in, sign-out, email confirmation, and password reset. Configure only approved redirect URLs. Let the SDK handle session refresh and send the current **access token** as `Authorization: Bearer <JWT>` to FastAPI.
2. FastAPI authenticates every protected request. Verify the JWT signature using the project's published JWKS and an established verification library; constrain accepted algorithms and validate issuer, audience, expiry, not-before when present, key id, and subject. Never decode a JWT and treat its claims as trusted without signature verification. Supabase recommends public-key verification for asymmetric signing keys and describes key rotation/cache considerations in its [JWT guide](https://supabase.com/docs/guides/auth/jwts).
3. Put the verified subject on a request-scoped principal. Do not accept `user_id`, `role`, or workspace membership from request bodies as authority. Re-check account status and the membership/role required for the requested workspace and operation.
4. For normal database requests, forward the caller's access token to Supabase's Data API from a request-scoped backend client so the database sees the caller and evaluates RLS. Do not mutate a shared global client's user token: concurrent requests must never inherit one another's identity. If direct PostgreSQL connections are selected instead, set the authenticated role and JWT claim context transaction-locally for each transaction and prove connection-pool cleanup; never rely on a session-level claim that can leak to the next request.
5. Postgres RLS is the second, mandatory authorization layer. FastAPI checks provide clear API errors; they do not replace RLS. A publishable key is an identifier, not user authorization.

For asymmetric keys, cache JWKS only for a bounded period and allow refresh when an unknown `kid` appears; account for key rotation. For a project configured with legacy shared HS256 signing, do not copy the signing secret into Flowspace. Prefer asymmetric keys; otherwise use a trusted Auth verification path for tokens. A verified JWT can still be valid until expiry after a user action, so high-risk account changes should also re-check current user status with Auth. [JWT verification guidance](https://supabase.com/docs/guides/auth/jwts) · [Auth user retrieval](https://supabase.com/docs/reference/python/auth-getuser)

The browser SDK persists and refreshes sessions according to its client configuration. Treat access tokens as credentials; mitigate XSS with strict content security policy, output encoding, dependency hygiene, and no unsafe HTML rendering. If a future threat model requires tokens inaccessible to browser JavaScript, design a backend-for-frontend with HttpOnly, Secure, SameSite cookies as a separate architecture decision.

## 3. PostgreSQL schema proposal

Use UUID primary keys, UTC timestamps, foreign keys, unique constraints, explicit indexes, and reversible SQL migrations. Do not expose the `auth` schema through app queries. Keep email/password data in Auth; keep only the profile data Flowspace needs.

| Table | Key fields and relationships | Purpose |
|---|---|---|
| `public.profiles` | `user_id PK/FK auth.users(id)`, `display_name`, `avatar_path`, timestamps | Flowspace-owned profile fields; users can edit only their own profile. |
| `public.workspaces` | `id`, `name`, `created_by`, timestamps, `deleted_at` | Workspace root and lifecycle state. |
| `public.workspace_members` | `(workspace_id,user_id) PK`, `role`, `invited_by`, `joined_at`; FK to workspace and Auth user | Membership and authorization source of truth. Add an index beginning with `user_id` for membership lookups. |
| `public.pages` | `id`, `workspace_id`, nullable `parent_id`, `title`, `icon`, `created_by`, timestamps, `deleted_at`, `version` | Workspace page tree. Use a composite unique key `(workspace_id,id)` and composite parent FK to prevent cross-workspace parents. |
| `public.page_blocks` | `id`, `workspace_id`, `page_id`, `position`, `type`, `content jsonb`, timestamps | BlockNote block records. Composite FK ties each block to a page in the same workspace; unique `(page_id,position)`; index `(workspace_id,page_id,position)`. |
| `public.page_user_states` | `(user_id,page_id) PK`, `is_favorite`, optional `last_opened_at` | Per-user favorites and recency; these should not be global page flags. |
| `public.databases` | `id`, `workspace_id`, `page_id`, `name`, timestamps, `deleted_at` | Database collection metadata. |
| `public.database_properties` | `id`, `database_id`, `name`, `type`, `position`, `options jsonb` | Typed column definitions for Flowspace's flexible database UI. |
| `public.database_rows` | `id`, `workspace_id`, `database_id`, `position`, timestamps, `deleted_at` | Rows in a workspace database. |
| `public.database_cells` | `(row_id,property_id) PK`, `value jsonb`, timestamps | Flexible cell values; validate JSON according to the property's declared type in the API and, where practical, database constraints. |
| `public.tasks` | `id`, `workspace_id`, `page_id`, `title`, `status`, `priority`, `due_at`, `assignee_id`, `created_by`, timestamps, `completed_at`, `deleted_at` | Tasks; index workspace/status/due and assignee access paths. |
| `public.attachments` | `id`, `workspace_id`, `page_id`, `uploaded_by`, `bucket`, `object_path`, `mime_type`, `byte_size`, checksum, timestamps, `deleted_at` | Storage metadata and parent relationship; object names are generated server-side. |

Use composite foreign keys or equivalent constraints anywhere parent and child both carry a workspace id, so an application bug cannot attach a child to a different workspace. Use separate `page_user_states` rows for favorites rather than a shared `is_favorite` property. For page autosave, update the page and its blocks atomically; use a monotonically increasing `version` or ETag precondition to detect stale concurrent edits. Preserve recoverable deletion with `deleted_at` until the product defines permanent deletion and retention rules.

## 4. Workspace membership and permissions

Use application roles `owner`, `admin`, `editor`, and `viewer` in `workspace_members`, with a database enum or check constraint. Suggested capability matrix:

| Action | Owner | Admin | Editor | Viewer |
|---|:---:|:---:|:---:|:---:|
| Read workspace content | Yes | Yes | Yes | Yes |
| Create/edit pages, blocks, tasks, database rows | Yes | Yes | Yes | No |
| Change workspace settings and invite/remove non-owners | Yes | Yes | No | No |
| Transfer ownership or delete workspace | Yes | No | No | No |

Enforce rules on both FastAPI routes and RLS. A workspace selector is only a requested scope: every lookup must prove the verified user is a member. Never infer access from an object UUID, route nesting, email domain, or client-supplied role. Avoid a global `Super Admin` value stored in user-editable metadata. Platform-level support access, if required, should be a separate audited operational mechanism with stronger controls.

If policies need a membership helper to avoid recursive RLS checks, place it in a non-exposed `private` schema. A narrowly scoped `SECURITY DEFINER` function should derive the caller from `auth.uid()` internally, accept no arbitrary user id, set an empty/fixed `search_path`, schema-qualify all objects, have `PUBLIC` execute revoked, and be executable only by the required role. Review its owner and RLS bypass behavior. Prefer simple policies where they remain clear. Index every membership/filter column used by policies.

## 5. RLS, grants, and policy tests

Enable RLS on **every** table reachable through an exposed API schema. Revoke default grants from `anon` and `authenticated`, then grant only the operations the app needs. Add separate policies for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`, scoped to the `authenticated` role. `USING` limits existing rows; `WITH CHECK` validates inserted or resulting rows. A zero-row update is not a successful authorization test: assert returned rows or `RETURNING` values. Supabase's current guidance says to pair RLS with explicit grants and test allow/deny cases using pgTAP. [RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Securing the API](https://supabase.com/docs/guides/api/securing-your-api)

Minimum policy invariants:

- Anonymous users cannot read or mutate private Flowspace records.
- A user can read and update only their own profile.
- Workspace members can read rows only in workspaces where membership is active.
- Editors can create/update content but cannot manage membership or workspace ownership.
- Viewers can read but cannot insert/update/delete pages, blocks, rows, or tasks.
- A user cannot set `created_by`, `user_id`, `workspace_id`, or `uploaded_by` to another user's identity or move a row to a workspace they do not control.
- Parent page/database and child block/row must resolve to the same workspace.
- A member of workspace A cannot see or change any row in workspace B by guessing its UUID.
- Removing membership blocks subsequent reads/writes; define expected behavior for already-issued access tokens and confirm each request still queries current membership.

Write pgTAP tests for each table and CRUD operation, with `anon`, viewer, editor, admin, owner, non-member, and cross-workspace identities. Run `supabase test db` in CI against the migrations. Policy tests are a release gate, not optional documentation. [Supabase RLS testing guidance](https://supabase.com/docs/guides/database/postgres/row-level-security)

## 6. Pages, blocks, tasks, and database persistence

- **Pages and blocks:** Persist pages and blocks in one workspace transaction. Store structured BlockNote JSON in `content jsonb` and validate allowed block types, nesting, size, and schema version at the API. Use atomic replace/patch semantics with optimistic concurrency. Debounced client autosave should show saving/saved/error states, retry transient errors safely, and never report saved before the server commits. Keep local demo storage available behind the current mock mode.
- **Databases:** Persist database metadata, property definitions, row ordering, and values separately. Validate property types server-side. Define safe operations for property rename/delete and value conversion; do not let arbitrary client JSON become SQL identifiers or expressions.
- **Tasks:** Persist workspace scope, status, priority, due date, assignee, and lifecycle timestamps. Validate assignees are current members of the same workspace. Avoid treating task IDs as capabilities.
- **Search:** Query only through authenticated, RLS-filtered data paths. Apply workspace scope and visibility filters before returning titles or excerpts; do not use an unrestricted service-key search.
- **Consistency:** Add request idempotency to creates where retries can duplicate records. Return consistent 401/403/404/409/422 errors without leaking whether an inaccessible object exists. Add pagination and result limits before production-sized datasets.

## 7. User and account administration

Sign-up creates an Auth identity; an Auth trigger or explicit trusted workflow creates the matching profile. Confirm email by default and use narrowly allowlisted redirect URLs. Password reset must use Auth's recovery flow; Flowspace must not store passwords or invent local reset tokens. Avoid exposing whether an email exists in user-facing reset responses.

Users may update their own display name/avatar metadata. Workspace administrators manage membership roles through explicit API actions and audit records. They do not receive arbitrary access to Supabase Auth Admin operations. Creating, banning, confirming, or deleting Auth identities uses server-side Auth Admin APIs only. Current Supabase Python documentation requires a secret key for Admin methods and says to call them only from a trusted server; never send that key to the browser. [Auth Admin API](https://supabase.com/docs/reference/python/admin-api)

Keep application roles in the database membership table, not in user-editable `user_metadata`. Do not accept email or role claims as proof of workspace access. Define invitation expiry, role-change audit history, owner transfer, last-owner protection, account deletion behavior, and data retention before implementing the Admin screen.

## 8. File storage

Use a private Storage bucket. Store an attachment metadata row and an opaque generated object path such as `{workspace_uuid}/{page_uuid}/{attachment_uuid}`; do not use the original filename as an authorization boundary. RLS policies on `storage.objects` must control upload, read, list, move, and delete operations and should check workspace membership and editor permission. Bind metadata and object operations so a user cannot point metadata at another workspace's object.

Validate file size, MIME type, extension/content signature, and image dimensions at upload. Apply malware scanning or quarantine if the product accepts arbitrary documents. Serve downloads with short-lived signed URLs or authenticated reads. Never create a public bucket for private workspace content. Storage operations are governed by `storage.objects` policies; Supabase notes that service keys bypass those policies, so keep them server-only. [Storage access control](https://supabase.com/docs/guides/storage/security/access-control)

## 9. FastAPI contract changes when implementation is approved

- Replace fake login/register/reset success handlers with calls to Supabase Auth or remove those endpoints in favor of the client Auth SDK; never return a pretend authenticated user.
- Add a reusable FastAPI bearer-token dependency that verifies JWTs and creates a request-scoped principal. Return 401 for absent/invalid tokens and 403 for insufficient permissions.
- Apply workspace membership checks at service boundaries; keep resource queries scoped and rely on RLS as database enforcement.
- Keep consistent schemas, pagination, 404/409 behavior, and request validation. Do not expose raw SQL/Postgres errors or secret configuration.
- Add rate limits for authentication-adjacent and upload operations, audit events for membership/admin changes, and correlation IDs with secret/token redaction.
- Keep service/secret keys in a server secret manager. Supabase Admin endpoints require a secret key and are strictly privileged. [Auth Admin guidance](https://supabase.com/docs/reference/python/admin-api)

## 10. Phased implementation and acceptance gates

1. **Foundation:** local Supabase project, migrations, seed data, environment separation, profile/membership schema, Auth flows. Keep demo mode toggleable.
2. **Authorization:** grants, RLS policies, pgTAP allow/deny suite, cross-workspace tests, JWT dependency, policy review. Do not migrate user data before these pass.
3. **Persistence:** pages/blocks with optimistic concurrency, then tasks and database properties/rows, followed by search and pagination.
4. **Files and account operations:** private bucket policies, upload validation, signed access, invitation/role workflows, owner recovery, deletion/retention.
5. **Release:** staging migration rehearsal, backups/restore test, key-rotation drill, security review, audit logging, error monitoring, and rollback plan.

Every phase must preserve local mocks and their existing tests. Production cutover requires all RLS tests, FastAPI authorization tests, browser session/error tests, cross-workspace denial tests, and an explicit data migration/rollback plan. This document alone is not evidence that any control has been implemented.


## 11. Current implementation status after demo cleanup

This design remains proposed; the current cleanup branch intentionally keeps the application in restricted mode. No Supabase project configuration or migration files are present in the repository yet.

Before starting the authentication implementation:

- Create or select the Supabase project and confirm its project URL and publishable key through the deployment secret/configuration process.
- Configure approved local, staging, and production redirect URLs in Supabase Auth.
- Prefer asymmetric JWT signing keys where supported; record the issuer URL and expected audience for the API verifier.
- Store only the project URL and publishable key in frontend public configuration. Keep any secret/service key exclusively in backend deployment secrets.
- Do not enable workspace data routes until JWT verification, request-scoped user identity, database grants, RLS policies, and authorization tests all exist.
- Do not treat the cleanup branch's HTTP 503 responses as authentication; they are temporary fail-closed guards.

### Authentication acceptance tests

- Missing Authorization header returns 401.
- Malformed, expired, wrong-issuer, wrong-audience, wrong-algorithm, and invalid-signature tokens return 401.
- Valid token resolves the principal from its verified subject; client-provided user IDs and roles are ignored.
- Workspace access requires a current membership record; removed members lose access on the next request.
- A user cannot read or mutate data belonging to another workspace by guessing a UUID.
- No endpoint returns a user, role, workspace, or successful mutation when identity or authorization cannot be established.

