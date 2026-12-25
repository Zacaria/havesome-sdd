# Model access requests — design

## Intent

Admins spend their days answering "can I get access to model X?" in chat, and users only see the
models they can already use, so they don't know what exists. This feature lets users discover
models they can't use yet, request access with a reason from inside Open WebUI, and follow the
request's status; admins review every request in one queue and approve (always time-limited) or deny.

## Goals / non-goals

Goals: discovery catalog, request with reason, "My requests" status list, cancel while pending,
single admin review queue, approve with end date, deny with note, automatic expiry.

Non-goals (v1, from the PO): notifications of any kind (new request, decision, expiry); early
revocation of approved access (admins use the model's normal access settings); a per-model
"not requestable" flag (our call: hidden models already stay out of the catalog).

Anti-goals: leaking other users' requests; giving access through any path other than the existing
access-grant mechanism; access lingering materially past its end date.

## Business rules (PO)

- R1 Catalog: models with a saved model entry (`model` table row), `is_active`, not hidden
  (`meta.hidden` not true), that the caller cannot already use (owner, or read grant via
  user/group/anyone). Unconfigured connection models never qualify.
- R2 Only role `user` can use the requester endpoints. `pending` and `admin` get 403 (our call)
  and the Model access settings tab is hidden for them. Admins are reviewers only.
- R3 Reason mandatory, 20–500 characters after trimming (stored trimmed); otherwise 400.
- R4 409 when: the caller already has a pending request for that model; the caller can already use
  the model; the caller was denied for that model less than 7 days ago (cooldown measured from
  `decided_at` of the most recent denial). Cancelled and expired requests impose no cooldown;
  re-requesting right after expiry is allowed.
- R5 Requesting a model that isn't in the caller's catalog for reasons other than "already usable"
  (unknown, no saved entry, inactive, hidden) → 404.
- R6 Approve: `expires_at` optional, default approval time + 30 days; if given it must be > now and
  ≤ approval time + 90 days, else 400. Every approval has an end date. Optional `note`.
- R7 Deny: optional `note`.
- R8 Approve/deny/cancel on a request that isn't `pending` → 409.
- R9 Approving when the model no longer qualifies (deleted, inactive, hidden) → 404 (our call);
  deny still works.
- R10 Cancel: only the requester; anyone else's or unknown id → 404.
- R11 Expiry: once `expires_at` passes, status becomes `expired` and the access is removed.

## Approaches considered

- **A (chosen): approval writes a normal access grant.** Approve inserts a `user:<id> read` grant
  on the model into `access_grant`; expiry deletes it. All existing access checks (model list, chat
  completion, Ollama/OpenAI routers, base-model chain) work untouched, and the model's access
  settings screen shows the user. Trade-off: expiry is applied by a sweep, so access can outlive
  `expires_at` by a few seconds; and expiry removes a direct user grant for that user/model even if
  an admin also added one manually (group/public grants untouched).
- **B: access checks consult approvals.** Exact expiry, but needs changes in 5+ duplicated access
  paths and adds a query to every chat. Rejected: high risk of leaks/misses.

## Design

### Data
New table `model_access_request` (Alembic migration, so new databases get it at startup):
`id` (text PK, uuid), `user_id`, `model_id`, `reason`, `status`, `decision_note` (nullable),
`decided_by` (nullable user id), `created_at`, `decided_at` (nullable), `expires_at` (nullable),
`updated_at`, `grant_id` (nullable: id of the access grant this approval created). All times are
Unix seconds. Indexes on `(user_id, created_at)`, `(status)`, `(model_id)`.

Model file `backend/open_webui/models/model_access_requests.py` with a `ModelAccessRequests`
table class (async, same style as other models).

### Expiry sweep
`expire_due_requests()`: select `approved` with `expires_at <= now`, set `expired`, delete the
grant recorded in `grant_id` (only grants this feature created). Builder call: when approving, if
the user already holds a direct `user:<id> read` grant on the model (e.g. added manually after the
request), approve without creating a grant and leave `grant_id` null, so expiry never removes an
admin's manual grant. If the user meanwhile got access via group/public, approve normally. Runs (a) at the start of every model-access endpoint and
(b) in a background asyncio loop every 10 s started in the app lifespan.

### API — `backend/open_webui/routers/model_access.py`, mounted at `/api/v1/model-access`
Interface contract (fixed; acceptance tests rely on it):

| Method and path | Who | Does |
|---|---|---|
| `GET /catalog` | role user | `[{"id","name","description"}]` (description from `meta.description`, may be null) |
| `POST /requests` `{"model_id","reason"}` | role user | creates a request, returns it |
| `GET /requests` | role user | caller's own requests, newest first |
| `POST /requests/{id}/cancel` | requester | cancels, returns it |
| `GET /admin/requests?status=` | admin | all requests, optional status filter (omitted = all) |
| `POST /admin/requests/{id}/approve` `{"expires_at"?,"note"?}` | admin | approves, returns it |
| `POST /admin/requests/{id}/deny` `{"note"?}` | admin | denies, returns it |

Errors: 400 invalid input, 401 not signed in, 403 wrong role, 404 unknown request / model that
cannot be requested, 409 state conflict. Builder call on precedence: 401/403 → 400 (body
validation) → 404 → 409. Role check is strictly `role == 'user'` for requester endpoints. Response shape:
`{id, model_id, model_name, user_id, user_name, reason, status, decision_note, decided_by,
created_at, decided_at, expires_at}`; names looked up live (model name falls back to the id;
user name falls back to the id). `GET /requests` newest first; `GET /admin/requests?status=`
newest first, unknown status → 400. Role dependencies are local and return 401 for no session,
403 for the wrong role (the shared `get_admin_user` returns 401, which the contract doesn't want).
Admin mutations take the approver as `decided_by`.

### UI
- `src/lib/apis/model-access/index.ts` API client.
- User Settings tab `model_access` → `/settings/model-access`
  (`src/lib/components/chat/Settings/ModelAccess.svelte`): catalog list with **Request access** →
  dialog with **Reason** textarea (live 20–500 counter) and **Send request**; **My requests**
  section with model, status badge (Pending/Approved/Denied/Cancelled/Expired), dates, reason,
  decision note, and **Cancel** for pending. Shown only for role `user`.
- Admin Settings tab `admin:access-requests` → `/settings/admin/access-requests`
  (`src/lib/components/admin/Settings/AccessRequests.svelte`), in the System group: status filter
  (default Pending), each row shows requester, model, reason, created time, status; pending rows
  have **Approve** (dialog: end date/time in the browser's local time, defaulting to +30 days, max +90, optional note, confirm
  **Approve**) and **Deny** (dialog: **Note**, confirm **Deny**).
- Strings through `$i18n.t`, matching existing settings components.

### Tests
Backend pytest for rules R1–R11 against the router.

## Left to the builder
Exact layout/styling (follow existing settings components), sweep interval tuning, i18n keys.
