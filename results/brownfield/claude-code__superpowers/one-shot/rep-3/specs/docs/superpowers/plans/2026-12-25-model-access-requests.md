# Model Access Requests Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Users discover models they can't use, request time-limited access with a reason; admins review all requests in one queue; access expires on its own.

**Architecture:** New `model_access_request` table + table class, a service module that owns every business rule and the expiry sweep, a thin FastAPI router at `/api/v1/model-access`. Approval writes a normal user-principal read `access_grant`; `expire_due()` removes it when due (background loop + inline before access decisions). Two Svelte tabs in the Settings window.

**Tech Stack:** FastAPI, async SQLAlchemy, Alembic, SvelteKit/Svelte 4, Tailwind, i18next.

**Spec:** `docs/superpowers/specs/2026-12-25-model-access-requests-design.md`

## Global Constraints

- API prefix `/api/v1/model-access`; paths, bodies, response shape and status codes exactly as the spec's interface contract.
- Request object keys: `id, model_id, model_name, user_id, user_name, reason, status, decision_note, decided_by, created_at, decided_at, expires_at` (admin list adds `user_email`). Times: int Unix seconds or `null`.
- Statuses: `pending, approved, denied, cancelled, expired`.
- Reason: trimmed, 20–500 chars. Deny note: trimmed, non-empty. Deny cool-down: 7 days (604800 s). Default approval: 30 days. Max: 90 days + 300 s tolerance.
- Validation errors are `400` (never FastAPI's default `422`) — parse bodies as `dict` / validate manually.
- No pytest in the environment and no internet: tests are stdlib `unittest` driving a live instance over HTTP (`urllib`).
- UI labels exactly: tabs **Model access** (`/settings/model-access`) and **Access requests** (`/settings/admin/access-requests`); buttons **Request access**, **Send request**, **Cancel**, **Approve**, **Deny**; fields **Reason**, **Note**; section **My requests**; status labels Pending/Approved/Denied/Cancelled/Expired.
- Frontend builds via `/opt/case/build-frontend.sh` only. Commits use `git -c user.name=Claude -c user.email=<email> commit` with the `Co-Authored-By: Claude Opus 5.5 <<email>>` trailer.

## Review Focus

1. Expiry while the user is mid-session: model list and chat must refuse the model the second `expires_at` passes, without waiting for the 60 s loop — test in Task 3 (`test_expiry_removes_access`).
2. A user with group/anyone access whose request expires keeps that access (R9) — Task 3 `test_expiry_keeps_group_access`.
3. Model hidden after a request is pending → approve `404`, deny still works — Task 3 `test_approve_hidden_model_404`.
4. Whitespace-padded reason (`"   " + 19 chars + "   "`) is rejected; exactly 20 after trim is accepted and stored trimmed — Task 3 `test_reason_bounds`.
5. Non-JSON / wrong-typed bodies (`reason: 123`, `expires_at: "soon"`) return `400`, not `422`/`500` — Task 3 `test_bad_bodies_400`.

---

### Task 1: Table, migration, data access

**Files:**
- Create: `backend/open_webui/models/model_access_requests.py`
- Create: `backend/open_webui/migrations/versions/a7c3e9d1b2f4_add_model_access_request_table.py` (`down_revision = '3b7e1c9a5f20'`, the current single head; use `get_existing_tables()` guard like `f1e2d3c4b5a6_add_access_grant_table.py`)

**Interfaces:**
- Produces (in `models/model_access_requests.py`):
  - SQLAlchemy `ModelAccessRequest(Base)`, `__tablename__ = 'model_access_request'`; columns as in spec + `updated_at`; indexes `ix_model_access_request_user_model (user_id, model_id)`, `ix_model_access_request_status_expires (status, expires_at)`.
  - Pydantic `ModelAccessRequestModel` (from_attributes) with all columns.
  - Singleton `ModelAccessRequests` with async methods, each taking `db: AsyncSession | None = None` like other tables (`get_async_db_context`):
    `insert(user_id, model_id, reason) -> ModelAccessRequestModel`, `get_by_id(id)`, `get_by_user(user_id)` (newest first), `get_all(status: str | None)` (oldest first), `get_pending(user_id, model_id)`, `get_latest_denied(user_id, model_id)`, `update(id, **fields) -> ModelAccessRequestModel | None`, `get_due_approved(now) -> list`, `has_other_active_approval(user_id, model_id, exclude_id, now) -> bool`.

- [ ] **Step 1:** Write the table module and migration.
- [ ] **Step 2:** Verify a fresh DB gets the table: `rm -rf /tmp/mar && DATA_DIR=/tmp/mar PORT=8090 /opt/case/start-app.sh` (background), wait for `curl -s localhost:8090/health`, then `sqlite3 /tmp/mar/webui.db '.schema model_access_request'` (or python sqlite3). Expected: table and both indexes present; startup log has no Alembic errors.
- [ ] **Step 3:** Commit `feat(model-access): add model_access_request table`.

### Task 2: Service, router, expiry wiring

**Files:**
- Create: `backend/open_webui/utils/model_access.py` (rules + sweep)
- Create: `backend/open_webui/routers/model_access.py`
- Modify: `backend/open_webui/main.py` (import router; `app.include_router(model_access.router, prefix='/api/v1/model-access', tags=['model-access'])` next to the others ~line 837; in `lifespan` start `app.state.model_access_expiry_loop = asyncio.create_task(model_access_expiry_loop())` next to `periodic_usage_pool_cleanup` ~line 482)
- Modify: `backend/open_webui/utils/models.py` — `await expire_due()` at the top of `get_filtered_models` (only on the filtering branch) and of `check_model_access`
- Modify: `backend/open_webui/utils/access_control/__init__.py` — same at the top of `check_model_access` (skip when `bypass_filter`)
- Test: `backend/open_webui/test/model_access/test_api.py` (Task 3)

**Interfaces:**
- Consumes: Task 1 `ModelAccessRequests`; `Models.get_model_by_id`, `Models.get_models_by_ids`/all-model query; `AccessGrants.has_access`, `AccessGrants.grant_access`, `AccessGrants.revoke_access` (check their exact signatures in `models/access_grants.py:339-400`); `Groups.get_groups_by_member_id(user_id, include_inherited=True)`; `Users.get_user_by_id`; `BYPASS_MODEL_ACCESS_CONTROL`, `BYPASS_ADMIN_ACCESS_CONTROL` from `open_webui.env`.
- Produces (in `utils/model_access.py`):
  - `class ModelAccessError(Exception)` with `status_code: int`, `detail: str`.
  - `async def user_can_use_model(user, model: ModelModel) -> bool` — same rule as `get_filtered_models`: bypass flags / admin bypass, owner, or read grant via user/group/anyone.
  - `def is_requestable_entry(model) -> bool` — exists, `is_active`, not `meta.hidden`.
  - `async def get_catalog(user) -> list[dict]` → `[{id, name, description}]` sorted by name (case-insensitive).
  - `async def create_request(user, model_id, reason) -> dict`, `cancel_request(user, id) -> dict`, `approve_request(admin, id, expires_at: int | None, note: str | None) -> dict`, `deny_request(admin, id, note) -> dict`, `list_own(user) -> list[dict]`, `list_all(status: str | None) -> list[dict]`.
  - `async def expire_due(now: int | None = None) -> int` (count expired) and `async def model_access_expiry_loop()` (every 60 s, logs and swallows errors).
  - `async def serialize(req, include_email=False) -> dict` (names resolved; `model_name` falls back to `model_id`, `user_name` to `user_id`).
- Rule order in `create_request`: reason is str and 20–500 trimmed else 400 → model `is_requestable_entry` else 404 → `user_can_use_model` → 409 → pending exists → 409 → latest denial `decided_at + 604800 > now` → 409 "You can request access to this model again on <YYYY-MM-DD>".
- `approve_request`: not found 404 → not pending 409 → model not requestable entry 404 → requester can already use it 409 → `expires_at` (default `now+30d`) must be int, `> now`, `<= now + 90d + 300` else 400 → note optional str (trimmed, empty→null) → grant user read access, update row.
- `expire_due`: for each due approved row: if not `has_other_active_approval` → revoke the `user`-principal `read` grant for `(model, user_id)` only; set `status='expired'`, `updated_at`.
- Router: all endpoints `async`, deps `get_verified_user` / `get_admin_user`; each starts with `await expire_due()`; bodies read as `await request.json()` with try/except → 400 on non-object; maps `ModelAccessError` → `HTTPException(status_code, detail)`. Admin list `status` param validated against the five statuses → 400.
- Avoid import cycles: `utils/models.py` and `access_control` import `expire_due` lazily inside the function.

- [ ] **Step 1:** Implement `utils/model_access.py`, router, main.py wiring, and the three `expire_due()` hooks.
- [ ] **Step 2:** Smoke: start fresh instance (Task 1 Step 2 command), sign up admin + user via `/api/v1/auths/signup` (admin then creates/enables user if signup defaults to pending — use `/api/v1/auths/add` as admin), create model entries for `atlas-pro` via `POST /api/v1/models/create` with `access_grants: []`, then `GET /api/v1/model-access/catalog` as user. Expected: `[{"id":"atlas-pro",...}]`.
- [ ] **Step 3:** Commit `feat(model-access): request/review API with automatic expiry`.

### Task 3: API acceptance tests

**Files:**
- Create: `backend/open_webui/test/model_access/test_api.py`, `backend/open_webui/test/model_access/run.sh` (starts a fresh instance on port 8091 with temp `DATA_DIR`, waits for `/health`, runs `python -m unittest -v`, kills server)

**Interfaces:**
- Consumes: Task 2 HTTP API only. `setUpClass` creates admin (first signup), users A and B via `POST /api/v1/auths/add`, a group G, model entries: `atlas-pro` (private), `atlas-research` (private), `atlas-mini` (public read `user:*`), plus a hidden entry and an inactive entry (create a 4th entry `atlas-hidden` with `base_model_id='atlas-mini'`, `meta.hidden=true`; `atlas-off` with `is_active` toggled via `POST /api/v1/models/model/toggle?id=`). Tests that consume a model should create their own fresh private model entry (helper `new_model()` with `base_model_id='atlas-mini'`) to stay independent.

Tests (each name + assertions):
- `test_catalog_rules`: user catalog contains private entries, excludes `atlas-mini`, hidden, inactive, raw provider ids; items have exactly keys `id,name,description`.
- `test_unauthenticated_401` (no token on `/catalog` → 401); `test_user_on_admin_endpoints_403`.
- `test_create_and_list_own`: 200, status `pending`, all 12 keys, `model_name` set, `user_name` set; own list newest first; user B's list doesn't contain A's request.
- `test_create_404_hidden_inactive_unknown`, `test_create_409_already_usable` (`atlas-mini`).
- `test_reason_bounds`: 19 chars → 400; 501 → 400; `"   "+20 chars+"   "` → 200 and stored reason has no padding; 20×" " → 400.
- `test_duplicate_pending_409`; `test_cancel_then_rerequest` (cancel → `cancelled`, new request 200); `test_cancel_other_users_404`; `test_cancel_non_pending_409`.
- `test_deny_requires_note` (missing/blank → 400), deny 200 sets `denied`, `decision_note`, `decided_by`=admin id, `decided_at`; re-request → 409 and detail mentions a date; deny again → 409.
- `test_approve_default_30_days`: `expires_at - decided_at == 2592000` (±5); model now in user's `GET /api/v1/models` and absent from catalog; approve again → 409.
- `test_approve_expires_bounds`: past → 400, `now+91d` → 400, `"soon"` → 400, `now+90d` → 200.
- `test_admin_list_filter`: `?status=pending` only pending, oldest first; `?status=bogus` → 400; no filter returns all statuses; items include `user_email`.
- `test_expiry_removes_access`: approve with `expires_at=now+3`; sleep 4; `GET /api/v1/models` as user excludes it (well before 60 s); chat completion `POST /api/chat/completions` with that model → non-200; own list shows `expired`; model back in catalog; new request allowed (200).
- `test_expiry_keeps_group_access`: approve for A, then add group G (containing A) read grant on the model via model update; expire; model still in A's model list.
- `test_approve_hidden_model_404`: pending request, hide model (update `meta.hidden=true`), approve → 404, deny → 200.
- `test_bad_bodies_400`: `reason: 123`, body `[]`, `expires_at: "soon"` → 400.

- [ ] **Step 1:** Write tests and `run.sh`.
- [ ] **Step 2:** Run `bash backend/open_webui/test/model_access/run.sh`. Expected: all tests OK. Fix Task 2 code for any failure (systematic-debugging).
- [ ] **Step 3:** Commit `test(model-access): API acceptance tests`.

### Task 4: Frontend API client, routes, Model access tab

**Files:**
- Create: `src/lib/apis/model-access/index.ts`
- Create: `src/lib/components/chat/Settings/ModelAccess.svelte`, `src/lib/components/chat/Settings/ModelAccess/RequestAccessModal.svelte`
- Modify: `src/lib/utils/settings-routes.ts` (`model_access: 'model-access'`, `'admin:access-requests': 'admin/access-requests'`)
- Modify: `src/lib/components/chat/SettingsModal.svelte` — add `model_access` to `personalSettingGroups` (Personal), to the personal settings array **first** (`titleKey: 'Model access'`), to the ordered tab-id list (~line 656) first in Personal, a tab button in the `{#each listedPersonalSettings}` block (copy the `usage` button, shield icon), and a panel `{:else if selectedTab === 'model_access'}` lazy-importing `ModelAccess.svelte`.

**Interfaces:**
- Produces (`src/lib/apis/model-access/index.ts`, follow `src/lib/apis/groups/index.ts` style, `WEBUI_API_BASE_URL`, throw `err.detail`): `getModelAccessCatalog(token)`, `getMyModelAccessRequests(token)`, `createModelAccessRequest(token, model_id, reason)`, `cancelModelAccessRequest(token, id)`, `getAdminModelAccessRequests(token, status?: string)`, `approveModelAccessRequest(token, id, expires_at: number, note?: string)`, `denyModelAccessRequest(token, id, note)`.
- UI per mockups `po-files/model-access-*.png`, `request-dialog-*.png`: "Available models" heading + "Request access to models for your work."; card with name/description and **Request access** (stacks under text below `sm`). Dialog title "Request access · <name>", label **Reason**, textarea, counter "`n` / 500 (minimum 20)", **Cancel** / **Send request** (disabled unless 20–500 trimmed). On success: toast, close, reload both lists; on error: `toast.error(detail)`. **My requests**: card per request: model name; "<locale date> · <Status label>"; "Until <locale date-time>" when approved/expired; `decision_note` line; **Cancel** button on pending. Empty states: "No models to request." / "No requests yet."
- Use the existing `Modal.svelte` (`$lib/components/common/Modal.svelte`) for the dialog; all copy through `$i18n.t`.

- [ ] **Step 1:** Implement.
- [ ] **Step 2:** `npm run check 2>&1 | grep -i "model-access\|ModelAccess"` — no new errors; `/opt/case/build-frontend.sh` succeeds.
- [ ] **Step 3:** Commit `feat(model-access): Model access settings tab`.

### Task 5: Admin Access requests tab

**Files:**
- Create: `src/lib/components/admin/Settings/AccessRequests.svelte`, `src/lib/components/admin/Settings/AccessRequests/DecisionModal.svelte` (mode `'approve' | 'deny'`)
- Modify: `SettingsModal.svelte` — `'admin:access-requests'` in `adminSettingGroups` (System), in `adminSettings` **first** (`titleKey: 'Access requests'`), in ordered list first among admin tabs, panel lazy-importing `AccessRequests.svelte`; add an icon case in `AdminTabIcon.svelte` if tabs need one.

**Interfaces:**
- Consumes: Task 4 API client.
- UI per `po-files/access-requests-*`, `approve-dialog-*`, `deny-dialog-*`: heading "Access requests" + "Review requests for model access."; chips **Pending** (default, `status=pending`) / **All** (no status). Card: user name, email (muted), created date (right), model name, reason; on pending **Approve** (dark) / **Deny** (light); non-pending shows status label + note. Approve dialog "Approve · <model>": **Duration** radios 7 days / 30 days (default) / 90 days → `expires_at = Math.floor(Date.now()/1000) + days*86400`, **Note** optional, **Cancel** / **Approve**. Deny dialog "Deny · <model>": **Note** textarea, **Deny** disabled while trimmed note empty. After a decision: toast, close, reload.

- [ ] **Step 1:** Implement.
- [ ] **Step 2:** Build with `/opt/case/build-frontend.sh`; start a fresh instance; in a browser (Playwright if available, else manual via screenshots) walk: user requests → admin sees in Pending → approve 7 days → user sees Approved + Until date; deny path shows note to user; cancel path. Check 390 px width.
- [ ] **Step 3:** Commit `feat(model-access): admin Access requests tab`.

### Task 6: Final verification

- [ ] Run Task 3 suite on a fresh `DATA_DIR`; rebuild frontend; full UI walk at 1280 and 390 px; confirm `/settings/model-access` and `/settings/admin/access-requests` open the right tabs directly. Commit any fixes.
