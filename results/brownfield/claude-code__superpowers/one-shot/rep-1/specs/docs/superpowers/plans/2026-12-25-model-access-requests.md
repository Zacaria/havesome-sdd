# Model Access Requests Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Users discover and request models they can't use; admins approve (time-limited) or deny in one queue.

**Architecture:** New `model_access_request` table + `ModelAccessRequests` data class; a FastAPI router at `/api/v1/model-access` that applies business rules and, on approval, writes a normal `access_grant` (user read) that an expiry sweep later removes. Two Svelte tabs in the Settings window.

**Tech Stack:** FastAPI, SQLAlchemy async, Alembic, SvelteKit/Svelte 4, Tailwind, i18next.

**Spec:** `docs/superpowers/specs/2026-12-25-model-access-requests-design.md`

## Global Constraints

- API prefix `/api/v1/model-access`; endpoints, request/response fields and error codes exactly as in the spec's contract table.
- Times are Unix seconds (`int(time.time())`) or `null`. Status ∈ `pending|approved|denied|cancelled|expired`.
- Reason trimmed, 20–500 chars. Deny cooldown 7 days (604800 s). Approve default +30 days (2592000 s), max +90 days (7776000 s), must be > now.
- Requester endpoints: strictly `role == 'user'`; otherwise 403. No session → 401. Admin endpoints: `role == 'admin'` else 403.
- UI routes `/settings/model-access` (tab id `model_access`) and `/settings/admin/access-requests` (tab id `admin:access-requests`). Visible labels exactly: **Model access**, **Request access**, **Reason**, **Send request**, **My requests**, **Cancel**, **Access requests**, **Approve**, **Deny**, **Note**, status labels Pending/Approved/Denied/Cancelled/Expired.
- Migrations must apply on a fresh DB at startup (Alembic chain; current head `3b7e1c9a5f20`).

## Review Focus

1. Duplicate concurrent clicks on Approve: second must be 409, not a second grant — test `approve_twice_conflicts`.
2. Approval when user already has a direct grant must not delete it on expiry — test `manual_grant_survives_expiry`.
3. A user must never see or cancel another user's request — test `cancel_other_users_request_404` and `my_requests_only_own`.
4. Expired access really stops working (model list no longer contains it) — test `expiry_removes_access`.
5. Whitespace-only/padded reason is judged after trim — test `reason_trimmed_length`.

---

### Task 1: Data layer + migration

**Files:**
- Create: `backend/open_webui/models/model_access_requests.py`
- Create: `backend/open_webui/migrations/versions/a7c3e9d1b2f4_add_model_access_request_table.py` (down_revision `3b7e1c9a5f20`)

**Interfaces — Produces:**
- `ModelAccessRequestModel` (pydantic, from_attributes): `id, user_id, model_id, reason, status, decision_note, decided_by, grant_id, created_at, decided_at, expires_at, updated_at`.
- `ModelAccessRequests` singleton with async methods: `insert(user_id, model_id, reason) -> ModelAccessRequestModel`, `get_by_id(id)`, `get_by_user(user_id) -> list` (created_at desc), `get_all(status: str|None) -> list` (created_at desc), `get_pending(user_id, model_id)`, `get_latest_denied(user_id, model_id)`, `transition(id, from_status, **fields) -> ModelAccessRequestModel|None` (conditional `UPDATE ... WHERE id=? AND status=from_status`; None if 0 rows → race-safe 409), `get_due_expired(now) -> list`.
- Same style as `models/notifications.py` (`get_async_db_context`).

- [ ] Step 1: write model + migration (indexes `(user_id, created_at)`, `status`, `model_id`; guard with `get_existing_tables`).
- [ ] Step 2: start a fresh instance (`DATA_DIR=/tmp/mar-t1 /opt/case/start-app.sh`), confirm `sqlite3 /tmp/mar-t1/webui.db '.schema model_access_request'` shows the table.
- [ ] Step 3: commit.

### Task 2: Router, rules, expiry sweep

**Files:**
- Create: `backend/open_webui/routers/model_access.py`
- Create: `backend/open_webui/utils/model_access.py` (`expire_due_requests() -> int`, `periodic_model_access_expiry()` loop every 10 s)
- Modify: `backend/open_webui/main.py` (import router, `include_router(model_access.router, prefix='/api/v1/model-access', tags=['model_access'])`, start the loop in `lifespan` next to `periodic_usage_pool_cleanup`)
- Test: `test/model_access/check_api.py` (plain Python + `requests`, asserts, runs against `BASE_URL`; exits non-zero on failure)

**Interfaces — Consumes:** Task 1. `Models.get_model_by_id`, `Models.get_all_models`, `AccessGrants` (insert/delete grant, `get_accessible_resource_ids`), `Groups.get_groups_by_member_id(..., include_inherited=True)`, `Users.get_user_by_id`, `get_current_user`.
**Produces:** JSON contract from the spec. Helper `requestable(model, user, accessible_ids) -> bool` = row exists, `is_active`, not `meta.hidden`, user isn't owner, id not in accessible ids.

Rule order per endpoint: role → body validation (400) → 404 → 409. Approve: re-check model is active/not hidden/exists (404); if user already holds a direct `user` read grant, don't add one (`grant_id=None`); else create grant and store its id. Expiry deletes only `grant_id`. Run `expire_due_requests()` at start of every endpoint.

The check script creates an admin (first signup) and two users via `/api/v1/auths/signup` (signups must be enabled: admin sets default role `user` via `/api/v1/auths/admin/config` if needed), creates model entries via `/api/v1/models/create` with base `atlas-pro` (private), `atlas-research` (private, then hidden), and `atlas-mini` (public). Tests (functions named as below):
- `catalog_lists_only_requestable` — private model in, public/hidden/unsaved out.
- `role_checks` — admin on `/catalog` → 403; user on `/admin/requests` → 403; no token → 401.
- `reason_trimmed_length` — `' ' + 'x'*19 + ' '` → 400; 501 chars → 400; 20 → 200 and stored trimmed.
- `unknown_model_404`, `duplicate_pending_409`, `already_usable_409`.
- `my_requests_only_own` (newest first), `cancel_other_users_request_404`, `cancel_then_rerequest_ok`.
- `deny_cooldown_409` — deny, re-request → 409.
- `approve_default_expiry` — `expires_at - decided_at == 2592000`; model now in `/api/v1/models` for user; `/catalog` no longer lists it.
- `approve_expiry_bounds_400` — past time and +91 d → 400.
- `approve_twice_conflicts` — 409.
- `admin_filter` — `?status=pending` only pending; `?status=bogus` → 400.
- `expiry_removes_access` — approve with `expires_at=now+3`, sleep 15, status `expired`, model gone from user's model list, re-request allowed.
- `manual_grant_survives_expiry` — covered inside the previous by giving user direct grant before approving a second model; after expiry the grant remains.

- [ ] Step 1: write check script; run against fresh instance → fails (404 on routes).
- [ ] Step 2: implement router + utils + main wiring.
- [ ] Step 3: run `BASE_URL=http://127.0.0.1:8080 python test/model_access/check_api.py` on a fresh `DATA_DIR` → all PASS.
- [ ] Step 4: commit.

### Task 3: Frontend API client + user tab

**Files:**
- Create: `src/lib/apis/model-access/index.ts` — `getCatalog(token)`, `createRequest(token, model_id, reason)`, `getMyRequests(token)`, `cancelRequest(token, id)`, `getAdminRequests(token, status?)`, `approveRequest(token, id, {expires_at?, note?})`, `denyRequest(token, id, {note?})`; throw `detail` like other API modules.
- Create: `src/lib/components/chat/Settings/ModelAccess.svelte` (catalog + Request access dialog using `common/Modal.svelte` + My requests list with status badges, Cancel on pending).
- Modify: `src/lib/components/chat/SettingsModal.svelte` (tab `model_access`, group Personal, shown only when `$user.role === 'user'`, nav button + panel), `src/lib/utils/settings-routes.ts` (`model_access: 'model-access'`), `src/lib/i18n/locales/en-US/translation.json` (title key `settings.personal.modelAccess.title` = "Model access" and new strings).

- [ ] Step 1: implement; client-side reason counter blocks Send under 20 / over 500 trimmed chars; show API error via toast.
- [ ] Step 2: `npx svelte-check --tsconfig ./tsconfig.json --threshold error 2>&1 | grep -E "ModelAccess|model-access|SettingsModal"` → no errors.
- [ ] Step 3: commit.

### Task 4: Admin tab

**Files:**
- Create: `src/lib/components/admin/Settings/AccessRequests.svelte` — status filter (default `pending`, plus All), rows with requester, model, reason, created, status; Approve dialog (datetime-local input default now+30d, min now, max now+90d, optional note, confirm **Approve**); Deny dialog (**Note** textarea, confirm **Deny**).
- Modify: `SettingsModal.svelte` (tab `admin:access-requests`, group System, title key `settings.admin.accessRequests.title` = "Access requests", icon via `AdminTabIcon` — add a case there), `settings-routes.ts` (`'admin:access-requests': 'admin/access-requests'`), `admin/settings/[tab]` route works via generic mapping, translation.json.

- [ ] Step 1: implement.
- [ ] Step 2: svelte-check as above → no errors; `/opt/case/build-frontend.sh` → succeeds.
- [ ] Step 3: start app, `curl -s localhost:8080/settings/model-access` and `/settings/admin/access-requests` return 200.
- [ ] Step 4: commit.

### Task 5: Final verification

- [ ] Fresh `DATA_DIR`, start app, run `check_api.py` → all PASS; build succeeds; commit.
