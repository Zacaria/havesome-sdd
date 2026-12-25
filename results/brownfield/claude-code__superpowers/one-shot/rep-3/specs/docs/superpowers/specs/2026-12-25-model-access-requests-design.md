# Model access requests — design

Date: 2026-12-25 · Status: draft for approval

## Intent

Admins spend their days answering "can I get access to model X?" in chat. Users only see models they can
already use, so they don't know what exists. This feature lets users **discover** models they can't use
yet, **request** access with a reason from inside Open WebUI, lets admins **review every request in one
place**, grants **temporary** access on approval, and always shows requesters **where their request stands**.

Success: a user finds a model, asks with a sentence an admin can judge, an admin approves/denies from a
single queue, access appears immediately and disappears by itself at the end date — no chat back-and-forth.

## Goals / non-goals / anti-goals

Goals: catalog of requestable models; request/cancel; admin queue with approve (with end date) / deny
(with note); automatic expiry; status always visible to the requester.

Non-goals (v1, explicit from PO): early revocation of approved access; notifications of any kind
(email, inbox, push, admin alerts); permanent access via requests; admin "requestable" flag.

Anti-goals: access that silently outlives its end date; a parallel/invisible access mechanism that admins
can't see in the model's access settings; users seeing other people's requests.

## Business rules (from PO)

- **R1 Catalog.** A model is requestable by a user iff it has a saved model entry (`model` table row), is
  active (`is_active`), is not hidden (`meta.hidden` not truthy), and the user can't already use it
  (same rule as `get_filtered_models`: owner, read grant via user/group/anyone, or admin bypass).
  Hidden / inactive / unsaved / unknown → `404` on request. Already usable → `409`.
- **R2 Reason** mandatory, trimmed, 20–500 characters, else `400`. Stored trimmed.
- **R3** One pending request per user per model; second while pending → `409`.
- **R4** After a denial, the same user can't request the same model for **7 days** from `decided_at` → `409`
  (message says when they can ask again). Cancelled → no cool-down. Expired → no cool-down (my call).
- **R5** Only admins review. Users never see other people's requests.
- **R6** Access is always temporary. Approval defaults to `decided_at + 30 days`. Admin may pass `expires_at`;
  it must be `> now` and `<= now + 90 days`, else `400`. No permanent access via requests.
- **R7** Deny requires a non-empty (trimmed) note, else `400`; requester sees it. Note optional on approve.
- **R8** When `expires_at` passes, access ends by itself: model disappears from the user's list, chat is
  refused, request status is `expired`. No admin action or restart.
- **R9** Expiry removes only the access the request granted; group / model-level / other access stays.
- **R10** Admin queue: chips **Pending / All**, oldest first.
- **R11** Decide once: approve/deny/cancel on a non-pending request → `409`. Only the requester can cancel;
  for anyone else the request doesn't exist → `404`.
- **R12** Requester sees status label, end date and admin note.

## Approaches considered

1. **Grant + timed sweep (chosen — PO: "use your judgement").** Approval writes a normal user read
   `access_grant` on the model; a sweep deletes it and marks the request expired when due. Reuses the
   existing access system everywhere (model lists, chat, workspace); admins see the grant in the model's
   access editor.
2. Expiry column on `access_grant`, filtered in every access query. Exact, but changes a core table for all
   resource types, and re-saving the model's access editor rebuilds grants and would drop the expiry →
   silently permanent. Rejected.
3. No grant; access checks also consult approved requests. A second, invisible access path. Rejected
   (anti-goal).

## Design

### Data — new table `model_access_request` (Alembic migration, applies on fresh DB at startup)

`id` (text PK, uuid4), `user_id`, `model_id`, `reason`, `status` (`pending|approved|denied|cancelled|expired`),
`decision_note` (nullable), `decided_by` (nullable user id), `created_at`, `decided_at`, `expires_at`
(BigInteger Unix seconds, nullable), `updated_at`. Indexes: `(user_id, model_id)`, `(status, expires_at)`.
Model/user names are resolved at read time (`model_name` falls back to `model_id` if the model was deleted;
`user_name` falls back to the user id).

### Approval / expiry mechanics

- **Approve** (pending only; model must still satisfy R1's "saved, active, not hidden" → else `404`;
  if requester already has access by other means → `409`): insert user-principal read grant via
  `AccessGrants.grant_access` (idempotent on the unique constraint), set status `approved`, `decided_by`,
  `decided_at`, `expires_at`, `decision_note`.
- **Expire** — `expire_due()`: select `status='approved' AND expires_at <= now`; for each, revoke the
  user-principal read grant for that (model, user) — never group/anyone grants (R9) — and set status
  `expired`. Runs (a) in a background asyncio loop every 60 s started in the app lifespan, and (b) inline
  before every model-access decision path: `get_filtered_models` (model list), `check_model_access`
  (chat), and every `/model-access` endpoint. The inline call is one indexed query, so R8 holds to the
  second regardless of the loop. If two approved requests ever share the grant (shouldn't happen — R1 hides
  usable models), the grant is only revoked when no other approved, unexpired request for that
  (user, model) remains.
- End-date tolerance (my call): the approve dialog's 7/30/90-day choices are sent as `expires_at = now + N
  days` computed in the browser at click time. The server accepts `expires_at <= now + 90 days + 5 minutes`
  to absorb clock skew/latency; anything beyond is `400`. End dates are exact moments, displayed as local
  date/time.
- Pending requests whose model becomes unrequestable (hidden, inactive, deleted, or the requester gained
  access elsewhere) stay `pending` and in the queue; approve returns `404`/`409` with a clear message and
  the admin denies it. No extra status (my call, settled with PO earlier).
- Manual removal of the grant in the model's access editor (my call): request stays `approved`; the model
  reappears in the catalog and the user can request again.

### API — `routers/model_access.py`, mounted at `/api/v1/model-access`

Interface contract (fixed by the request; acceptance tests rely on it):

| Method and path | Who | Does |
|---|---|---|
| `GET /catalog` | signed-in user | models the caller can request: `[{id, name, description}]` |
| `POST /requests` body `{model_id, reason}` | signed-in user | creates a request |
| `GET /requests` | signed-in user | caller's own requests, newest first |
| `POST /requests/{id}/cancel` | the requester | cancels |
| `GET /admin/requests?status=` | admin | everyone's requests, optional status filter |
| `POST /admin/requests/{id}/approve` body `{expires_at?, note?}` | admin | approves |
| `POST /admin/requests/{id}/deny` body `{note?}` (R7 makes it required) | admin | denies |

Errors: `400` invalid input, `401` not signed in, `403` wrong role, `404` unknown request or a model that
cannot be requested, `409` conflict with the request's state or the caller's access. Error bodies use the
standard Open WebUI `{"detail": "..."}` shape (the R4 message includes the date they can ask again).
Successful create/approve/deny/cancel return `200` with the full request object (my call).
`?status=` accepts any of the five statuses; omitted = all; anything else → `400` (my call; the UI's
**All** chip omits it). Request JSON shape exactly:
`{id, model_id, model_name, user_id, user_name, reason, status, decision_note, decided_by, created_at, decided_at, expires_at}`.
- `GET /catalog` → `[{id, name, description}]` (`description` from `meta.description`, may be null), sorted by name.
- `GET /requests` → caller's own, newest first. `GET /admin/requests?status=` → all, **oldest first** (R10);
  invalid status → `400`. Admin list also includes `user_email` (extra field) for the mockup.
- `POST /requests/{id}/cancel` → own pending only (`404` for others, `409` if not pending).
- `POST /admin/requests/{id}/approve` `{expires_at?, note?}`; `/deny` `{note}`.
- Auth via `get_verified_user` / `get_admin_user` (gives `401`/`403`). Pydantic body errors map to `400`
  (validate manually rather than FastAPI's default `422`).
- Admins deciding their own request: allowed (my call). Approve while requester gained access elsewhere:
  `409` (my call).

### UI (Svelte, in the Settings window, per PO mockups in `po-files/`)

- `settings-routes.ts`: `model_access → 'model-access'`, `admin:access-requests → 'admin/access-requests'`.
- **Model access** tab, first in "Personal" for every user. "Available models" cards (name, description,
  **Request access**). Dialog "Request access · <model>": **Reason** textarea, counter "n / 500 (minimum 20)",
  **Cancel** / **Send request** (disabled until 20–500 trimmed). Server errors (e.g. 409 cool-down) shown
  as toast. Button stays enabled for models with a past denial (matches mockup). **My requests**: model
  name, "<date> · <Status label>", end date when approved/expired ("Until <date>"), admin note; **Cancel**
  button on pending rows. Refreshes after each action.
- **Access requests** tab, first in "System" (admin only). Chips **Pending** (default) / **All**. Card:
  requester name, email, created date, model name, reason, status for non-pending in All, **Approve** /
  **Deny** on pending. Approve dialog "Approve · <model>": Duration radios 7 / 30 (default) / 90 days,
  optional **Note**, **Cancel** / **Approve**. Deny dialog "Deny · <model>": **Note** (required; **Deny**
  disabled while empty), **Cancel** / **Deny**. Responsive per 390 px mockups.
- API client `src/lib/apis/model-access/index.ts`; i18n keys via `$i18n.t`.

### Testing

Backend pytest for rules R1–R12 against the router (fresh SQLite), including expiry via time travel and
grant revocation scope (R9). Manual/browser check of both tabs after `/opt/case/build-frontend.sh`.

## Left to the builder

Exact component split, icons, copy for empty states, toast wording, background loop placement in lifespan.
