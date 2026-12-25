# Model Access Requests Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Users discover models they can't use, request access with a reason, and track it. Admins approve with an expiry or deny, from one queue.

**Architecture:** A new `model_access_request` table plus an Alembic migration. A FastAPI router at `/api/v1/model-access`. Approval writes an ordinary per-user read `access_grant`, and a sweep removes it at expiry. The sweep runs in a 60 s background task, before every model-access endpoint, and inside `AccessGrants.has_access` / `get_accessible_resource_ids` for `resource_type == 'model'`. There are two new Settings-window tabs in Svelte.

**Tech Stack:** FastAPI, async SQLAlchemy, Alembic, SvelteKit/Svelte 4, Tailwind, i18next.

**Spec:** `docs/superpowers/specs/2026-12-25-model-access-requests-design.md`. Rules B1–B14 are referenced by number.

## Global Constraints

- Base path `/api/v1/model-access`. Endpoint, body and response field names exactly as in the spec's "Contract" bullet.
- Times are integer Unix seconds or `null`. `status` ∈ `pending|approved|denied|cancelled|expired`.
- Errors: 400 invalid input (never 422), 401 not signed in, 403 wrong role, 404 unknown request or non-requestable model, 409 state conflict. Body `{"detail": str}`.
- Wrong role is **403**. Don't use `get_admin_user` (it returns 401). Use `get_verified_user`, then check `user.role`.
- Limits: reason 20–500 trimmed chars. Note ≤500 trimmed chars, empty → null. Default expiry 30 days (2 592 000 s), max 90 days (7 776 000 s). Deny cool-down 7 days (604 800 s).
- Migration `down_revision = '3b7e1c9a5f20'`. It must apply on a fresh SQLite DB at startup.
- UI copy (exact): tabs "Model access" and "Access requests". Buttons "Request access", "Send request", "Cancel", "Approve", "Deny". Field labels "Reason", "Note". Section "My requests". Statuses "Pending", "Approved", "Denied", "Cancelled", "Expired".
- Addresses: `/settings/model-access` (tab id `model_access`) and `/settings/admin/access-requests` (tab id `admin:access-requests`).
- No notifications, no early revoke, no expiry edits.

## Review Focus

1. Admin saves the model in the editor after approval, which recreates grants with new ids. The request must stay `approved`, and the grant must still be removed at expiry. Test in Task 2.
2. Admin removes the user's grant by hand in the model editor. The request must show `expired`. Test in Task 2.
3. Reason that is whitespace-padded or not a string, and malformed or missing JSON. Expect 400, not 422 or 500. Test in Task 1.
4. A model hidden or deactivated while a request is pending: approve returns 409 and deny returns 200. A request for a hidden model returns 404. Test in Task 2.
5. A user who already has access through a group or "anyone". The model must not appear in the catalog, and a request returns 409. Test in Task 1.

---

## Test harness (used by Tasks 1–2)

Tests use stdlib `unittest` + `urllib`, because pytest isn't installed. They live in `backend/open_webui/test/model_access/`.

`_server.py` provides `class LiveServer`. It starts `/opt/case/start-app.sh` with `PORT=8099` and `DATA_DIR=<tempdir>`, waits until `GET /health` returns 200 (timeout 120 s), and on `stop()` kills the process. It also provides `api(method, path, token=None, body=None, raw=None) -> (status:int, json)`.

It also provides these helpers:
- `signup_admin()`: the first `/api/v1/auths/signup` call.
- `add_user(admin_tok, email, role='user') -> (id, token)`: via `/api/v1/auths/add`, then `/api/v1/auths/signin`.
- `create_model(admin_tok, id, name, description='', hidden=False, is_active=True, access_grants=[]) -> dict`: `POST /api/v1/models/create` with `{id, base_model_id: None, name, meta: {description, hidden}, params: {}, access_grants, is_active}`.

Each test module starts one server in `setUpClass`. Run the tests with:
`cd /app/backend && python -m unittest open_webui.test.model_access.<module> -v`

---

### Task 1: Storage, migration, requester endpoints

**Files:**
- Create: `backend/open_webui/models/model_access_requests.py`
- Create: `backend/open_webui/migrations/versions/c7a1d2e3f4b5_add_model_access_request_table.py`
- Create: `backend/open_webui/routers/model_access.py`
- Modify: `backend/open_webui/main.py` (import the router, then `app.include_router(model_access.router, prefix='/api/v1/model-access', tags=['model_access'])` next to `models.router`)
- Create: `backend/open_webui/test/__init__.py`, `test/model_access/__init__.py`, `_server.py`, `test_requester.py`

**Interfaces:**
- Produces `ModelAccessRequests` (singleton table class) with these methods:
  - `insert(user_id, model_id, reason) -> ModelAccessRequestModel`
  - `get_by_id(id)`
  - `list_by_user(user_id)`, newest first
  - `list_all(status: str|None)`, oldest first
  - `latest_by_user_model(user_id, model_id, status) -> Model|None`
  - `update(id, **fields) -> Model`
  - `sweep_expired(now: int|None=None) -> int`
  - `has_due_expiry(now) -> bool`
- `ModelAccessRequestModel` fields are the columns in the spec. `grant_preexisted: bool`.
- Router helpers that Task 2 reuses:
  - `to_response(req) -> dict`, in the contract shape
  - `is_requestable_model(model) -> bool`, which checks active, not `meta.hidden` and exists
  - `user_can_use(user, model) -> bool`, true for the owner or `AccessGrants.has_access(read)`. It is always true when `BYPASS_MODEL_ACCESS_CONTROL` is on.

- [ ] **Step 1: Write the failing tests in `test_requester.py`**

```python
test_catalog_lists_only_requestable:  # saved m-open (grant user:* read), m-private, m-hidden(hidden=True), m-off(is_active=False)
    catalog ids == ['m-private'] (for role user); each item has keys {'id','name','description'}; atlas-mini absent
test_catalog_admin_empty: admin GET /catalog -> 200, []
test_catalog_unauthenticated: GET /catalog without token -> 401
test_create_request_ok: POST {'model_id':'m-private','reason':'  ' + 'x'*20 + '  '} -> 200, status 'pending', reason == 'x'*20,
    model_name == 'Private', user_id == uid, decided_by is None, decided_at is None, expires_at is None, isinstance(created_at,int)
test_reason_bounds: 19 chars -> 400; 'x'*19 padded with spaces -> 400; 501 chars -> 400; 500 chars -> 200 (on another model)
test_bad_bodies_400: reason=123 -> 400; missing model_id -> 400; raw body b'{' -> 400
test_admin_cannot_create: admin POST /requests -> 403
test_unknown_or_hidden_model_404: model_id 'nope' -> 404; 'm-hidden' -> 404; 'atlas-mini' (unsaved) -> 404
test_already_has_access_409: 'm-open' -> 409; model granted to a group the user is in -> 409
test_duplicate_pending_409: second request same model -> 409
test_list_newest_first: GET /requests order by created_at desc, only caller's rows
test_cancel: own pending -> 200 status 'cancelled'; cancel again -> 409; other user's id -> 404; unknown id -> 404
test_cancel_has_no_cooldown: after cancel, new request same model -> 200
```

- [ ] **Step 2: Run the tests and confirm they fail.** Run `python -m unittest open_webui.test.model_access.test_requester -v`. Expect 404s on every endpoint.

- [ ] **Step 3: Write the table and migration.** The SQLAlchemy `Base` class follows `models/notifications.py` style, with indexes `ix_model_access_request_user_model_status (user_id, model_id, status)` and `ix_model_access_request_status_expires (status, expires_at)`. The migration creates the same table and indexes, and `downgrade` drops them.

- [ ] **Step 4: Write the router's requester endpoints.** Bodies are read with `await request.json()` and validated in the handler, raising `HTTPException(400)`, so FastAPI never returns 422. Name and user resolution uses `Models.get_model_by_id` / `Users.get_user_by_id`, falling back to the id. Create checks run in the order spec B2 → B3 → B1 → B5 → B4 → B6. Every handler calls `await ModelAccessRequests.sweep_expired()` first.

- [ ] **Step 5: Run the tests and confirm they pass.** Same command as Step 2. Expect OK.

- [ ] **Step 6: Commit** `feat(model-access): request table, migration and requester API`

### Task 2: Admin review, grants, expiry

**Files:**
- Modify: `backend/open_webui/routers/model_access.py`
- Modify: `backend/open_webui/models/model_access_requests.py` (`sweep_expired`, `has_due_expiry`)
- Modify: `backend/open_webui/models/access_grants.py`. At the top of `has_access` and `get_accessible_resource_ids`, when `resource_type == 'model'`, call `await _sweep_model_access_expiry()`. That function lazily imports `ModelAccessRequests` and calls `sweep_expired()` only if `has_due_expiry(now)` is true. Exceptions are logged and swallowed.
- Modify: `backend/open_webui/main.py` (`lifespan`: `app.state.periodic_model_access_expiry = asyncio.create_task(periodic_model_access_expiry())`, which loops every 60 s)
- Create: `backend/open_webui/test/model_access/test_admin.py`

**Interfaces:**
- Consumes everything Task 1 produces.
- Sweep algorithm (spec "Expiry"):
  1. For approved requests with `expires_at <= now`: if not `grant_preexisted`, delete `access_grant` rows where (`resource_type='model'`, `resource_id=model_id`, `principal_type='user'`, `principal_id=user_id`, `permission='read'`). Then set `status='expired'`.
  2. Set `status='expired'` on approved requests that have no such grant row.
  Everything happens in one transaction.
- `has_due_expiry` is one `EXISTS` query over approved requests where `expires_at <= now`.

- [ ] **Step 1: Write the failing tests in `test_admin.py`**

```python
test_non_admin_403: user GET /admin/requests -> 403; approve/deny as user -> 403
test_queue_oldest_first_and_filter: 3 requests -> order created_at asc; ?status=pending only pending; ?status=bogus -> 400
test_approve_default_expiry: approve {} -> 200, status 'approved', decided_by == admin_id, expires_at - decided_at == 2592000 (±2);
    user GET /api/models now includes model id; catalog no longer lists it
test_approve_expiry_bounds: expires_at=now-10 -> 400; now+90d+60 -> 400; 'abc' -> 400; note 'n'*501 -> 400; now+90d-60 -> 200
test_approve_twice_409, test_deny_after_approve_409, test_cancel_after_approve_409
test_unknown_request_404: approve/deny 'nope' -> 404
test_deny_with_note_and_cooldown: deny {'note':' no '} -> decision_note 'no', status 'denied'; user re-request same model -> 409
test_approve_hidden_or_inactive_model_409: hide model via /api/v1/models/model/update (meta.hidden=True) -> approve 409; deny -> 200
test_expiry_removes_access: approve expires_at=now+3; sleep 5; user GET /api/models excludes model; request status 'expired'
test_editor_save_keeps_approval: approve; admin re-saves model via /api/v1/models/model/update with current access_grants
    -> request still 'approved' and user still has access
test_manual_grant_removal_expires: approve; admin sets access_grants=[] via /api/v1/models/model/access/update -> GET /requests shows 'expired'
test_preexisting_direct_grant_kept: request pending, admin adds user read grant, approve expires_at=now+3, sleep 5 -> status 'expired', user still has access
```

- [ ] **Step 2: Run the tests and confirm they fail.** Run `python -m unittest open_webui.test.model_access.test_admin -v`. Expect 404 on the admin routes.

- [ ] **Step 3: Write the admin endpoints.** Check the admin role first and return 403 for anyone else. Approve checks: 404 → B8 (409) → B9/B10 (400) → B11 (409). It then creates the grant via `AccessGrants` in one session, with `grant_preexisted` set from an existence check first. Deny checks: 404 → B8 → B10.

- [ ] **Step 4: Write the sweep, the `access_grants.py` hook and the lifespan task.**

- [ ] **Step 5: Run both test modules and confirm they pass.** Expect OK. If `test_editor_save_keeps_approval` fails, check that the sweep matches grants by key, not by id.

- [ ] **Step 6: Commit** `feat(model-access): admin review, temporary grants and expiry`

### Task 3: Requester UI — Settings › Model access

**Files:**
- Create: `src/lib/apis/model-access/index.ts`
- Create: `src/lib/components/chat/Settings/ModelAccess.svelte`
- Create: `src/lib/components/chat/Settings/ModelAccess/RequestAccessModal.svelte`
- Modify: `src/lib/components/chat/SettingsModal.svelte` (adds a tab `model_access` after `personalization`, with an icon and content render, following the pattern of the existing tabs)
- Modify: `src/lib/utils/settings-routes.ts` (`model_access: 'model-access'`)
- Modify: `src/lib/i18n/locales/en-US/translation.json` (adds keys `settings.personal.modelAccess.*`)

**Interfaces:**
- The API client exports:
  - `getModelAccessCatalog(token)`
  - `createModelAccessRequest(token, model_id, reason)`
  - `getMyModelAccessRequests(token)`
  - `cancelModelAccessRequest(token, id)`
  - `getAdminModelAccessRequests(token, status?)`
  - `approveModelAccessRequest(token, id, {expires_at?, note?})`
  - `denyModelAccessRequest(token, id, {note?})`
- All of them throw `detail` on a non-OK response.

- [ ] **Step 1: Write the API client.**
- [ ] **Step 2: Build the tab and modal.**
  - The tab shows an "Available models" list (name, description, **Request access** button) and **My requests** (model name, status badge, reason, created date, decision note, expiry date; **Cancel** on pending rows).
  - The modal has a **Reason** textarea with a live `n/500` count. **Send request** stays disabled until the trimmed length is 20–500.
  - Errors show as `toast.error(detail)`. Both lists reload after each action. Empty states read "No models to request" and "No requests yet".
- [ ] **Step 3: Build and verify.** Run `/opt/case/build-frontend.sh`; it must exit 0. Then `npm run check 2>&1 | grep -i modelaccess` must show no new errors.
- [ ] **Step 4: Browser check.** As the user, open `/settings/model-access`, request a model, see it Pending, and cancel it.
- [ ] **Step 5: Commit** `feat(model-access): Model access settings tab`

### Task 4: Admin UI — Settings › Access requests

**Files:**
- Create: `src/lib/components/admin/Settings/AccessRequests.svelte`
- Create: `src/lib/components/admin/Settings/AccessRequests/DecisionModal.svelte`. It takes a `mode: 'approve'|'deny'` prop. Approve mode shows an optional `datetime-local` expiry (default now+30 d, `max` now+90 d) and an optional **Note**. Deny mode shows a **Note** field. The confirm button reads **Approve** or **Deny**.
- Modify: `SettingsModal.svelte` (adds a tab `admin:access-requests` in group "System" after `admin:groups`, admin-only like its neighbours)
- Modify: `settings-routes.ts` (`'admin:access-requests': 'admin/access-requests'`)
- Modify: `translation.json` (adds keys `settings.admin.accessRequests.*`)

- [ ] **Step 1: Build the queue.** It has a status filter (Pending default; All, Approved, Denied, Cancelled, Expired) and oldest-first rows showing requester, model, reason, created date and status badge. Pending rows get **Approve** and **Deny** buttons.
- [ ] **Step 2: Build the decision modal.** It converts the local date to Unix seconds before sending, and reloads the queue after success.
- [ ] **Step 3: Build and verify.** Run `/opt/case/build-frontend.sh`; it must exit 0.
- [ ] **Step 4: Browser check (full flow).** The user requests a model. The admin opens `/settings/admin/access-requests`, approves it, then denies another request with a note. The user's **My requests** shows Approved and Denied.
- [ ] **Step 5: Commit** `feat(model-access): Access requests admin tab`
