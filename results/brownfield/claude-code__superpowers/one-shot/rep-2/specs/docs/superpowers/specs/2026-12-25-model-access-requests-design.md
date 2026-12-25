# Model access requests — design

## Intent

Open WebUI admins spend their time answering "can I get access to model X?" in chat. Users only see models they can already use, so they can't tell what exists. This feature lets a user find the models they can't use yet and request one with a reason. Admins review every request in one queue and approve it, optionally with an expiry date, or deny it. Requesters can always see where each request stands.

## Goals

- Users can browse requestable models (catalog), request access with a reason, see their requests and status, and cancel a pending request.
- Admins have one queue of every request, filterable by status, where they approve (optionally setting `expires_at` and a note) or deny (optionally with a note).
- Approved access is time-limited: it lasts 30 days by default, at most 90 days, and is removed when it expires.
- The build follows Open WebUI's conventions: an async SQLAlchemy model module, an Alembic migration, a FastAPI router, a `src/lib/apis` client, and Settings-window tabs using i18n.

## Non-goals (v1)

- No notifications of any kind (inbox, push, email). The requester's list is the status channel.
- Admins can't revoke an approved request early. They use the model's normal access settings instead.
- Expiry can't be changed after approval. A user who needs more time sends a new request.
- Admins don't request access. Only role `user` creates requests, and admins are the only reviewers.

## Anti-goals

- A request must never show **Approved** when the user can't actually use the model.
- Access must not continue past `expires_at`, even briefly between cleanup runs.
- The core permission system for other resource types must not change.

## Business rules

| # | Rule | Error |
|---|---|---|
| B1 | A model is requestable only if it has a saved model row (`model` table), `is_active` is true, `meta.hidden` is not true, and the caller can't already use it: not the owner, and no read grant through user, group or "anyone". Provider models without a row never appear. | 404 on request |
| B2 | Only role `user` can create requests. | 403 for admins |
| B3 | The reason is required, and after trimming must be 20 to 500 characters. The trimmed text is stored. | 400 |
| B4 | A user can have only one pending request per model. | 409 |
| B5 | A user can't request a model they can already use. A model that is requestable except for the caller having access returns 409, not 404. | 409 |
| B6 | After a denial, the same user can't request the same model for 7 days from `decided_at`. A cancelled request starts no wait. | 409 |
| B7 | Only the requester can cancel, and only while the request is pending. Another user's request returns 404, a non-pending one 409. | 404 / 409 |
| B8 | Approve and deny work only on pending requests. | 409 |
| B9 | `expires_at` is optional and defaults to approval time plus 30 days. If given, it must be later than now and no more than 90 days after approval. | 400 |
| B10 | Notes are optional, trimmed, at most 500 characters. Empty becomes `null`. | 400 |
| B11 | Approving fails if the model has been deleted, deactivated or hidden since the request was made. Denying still works. | 409 |
| B11b | Approving is refused when the model is built on a model the requester cannot use (any hop in the `base_model_id` chain; an unsaved base is admin-only). The message names that model so the admin can share it first or deny. The catalog is unchanged. (Decided after the final review; the PO left it to us.) | 409 |
| B12 | Approving still goes ahead if the user gained access another way in the meantime. The request's own grant is added anyway. | — |
| B13 | The requester's list is newest first. The admin queue is oldest first. | — |
| B14 | Pending requests never expire on their own. **Expired** only applies to approved requests. | — |

## Approaches considered

- **A. Reuse access grants, with a cleanup pass (chosen).** A new `model_access_request` table stores requests. Approval adds a normal `access_grant` row (`resource_type='model'`, `principal_type='user'`, `principal_id=<user>`, `permission='read'`). The request is tied to that grant by its key (model, user, read), not by grant id, because saving a model in the editor deletes and recreates all its grants with new ids (`AccessGrants.replace_access_grants`). A cleanup pass deletes the grants of expired requests and marks those requests expired. Permission code for other resources stays untouched, and admins see and revoke the user in the model's normal access settings.
- B. Add `expires_at` to every `access_grant` and filter it in all grant queries. Rejected: it changes the core permission system for every resource type.
- C. Keep a separate temporary-grant table and consult it in the model access checks. Rejected: it duplicates permission logic, and the users it grants are invisible in the model editor.

The PO left the approach to us. A was picked because it reuses the existing permission model and keeps the change contained.

## Design

### Data

New table `model_access_request`, created by an Alembic migration whose `down_revision` is the current head `3b7e1c9a5f20`. Migrations run at startup, so a fresh database gets the table.

| column | type | notes |
|---|---|---|
| id | Text PK | uuid4 |
| user_id | Text, not null | requester |
| model_id | Text, not null | |
| reason | Text, not null | |
| status | Text, not null | pending / approved / denied / cancelled / expired |
| decision_note | Text, null | |
| decided_by | Text, null | user id of the admin |
| grant_preexisted | Boolean, not null, default false | true if an identical user/read grant already existed at approval (B12); such a grant is never deleted at expiry |
| created_at, decided_at, expires_at | BigInteger | Unix seconds; the last two are nullable |

Indexes: `(user_id, model_id, status)` and `(status, expires_at)`.

`model_name` and `user_name` are not stored. They're resolved when building the response. If the model row is gone, `model_name` falls back to `model_id`.

### Expiry and access that ends another way

`sweep_expired()` does the following in one transaction:

1. Find approved requests where `expires_at <= now`. Unless `grant_preexisted` is set, delete the (model, user, read) grant, then set the request to `expired`.
2. Find approved requests with no (model, user, read) grant left, for example because an admin removed the user in the model editor or deleted the model, which cascades to its grants. Set those to `expired`.

A model saved in the editor keeps the user's grant under a new id. That still matches the key, so the request stays approved and the grant is still removed at expiry.

When the sweep runs:
- **In the background** every 60 seconds, started from the `lifespan` in `main.py`, like the other periodic tasks.
- **Before every model-access API read and write**, so lists are always current.
- **When grants are used for model access**: `AccessGrants.has_access` and `AccessGrants.get_accessible_resource_ids` call a cheap expired-only step when `resource_type == 'model'`. This is a single indexed `EXISTS` query, and the update happens only if something matches. Access therefore stops exactly at `expires_at`, whichever endpoint checks it. The import is lazy to avoid a cycle.

If an approved model is later hidden or deactivated, the request stays approved. The grant still exists and an admin may re-enable the model. My call.

### API: `backend/open_webui/routers/model_access.py`, prefix `/api/v1/model-access`

Endpoints use the contract from the brief. Authentication uses `get_verified_user` and `get_admin_user`; role `pending` gets 401/403 as elsewhere.

- `GET /catalog` returns `[{id, name, description}]`, where `description` comes from `meta.description` or `null`, sorted by name. Admins get `[]`.
- `POST /requests` checks rules in this order: B2 (403), body validation B3 (400), then model existence and active/hidden state per B1 (404), B5 (409), B4 (409), B6 (409). It returns the created request.
- `GET /requests` returns the caller's requests, newest first.
- `POST /requests/{id}/cancel` enforces B7.
- `GET /admin/requests?status=` returns everyone's requests, oldest first. An unknown status returns 400.
- `POST /admin/requests/{id}/approve` takes `{expires_at?, note?}`. Unknown request: 404. Then B8 (409), B9 and B10 (400), then B11 (409). It creates the grant, skipping the insert if an identical user/read grant already exists and reusing that grant's id, then sets status, `decided_by`, `decided_at` and `expires_at`.
- `POST /admin/requests/{id}/deny` takes `{note?}`, enforcing B8 and B10.

Validation errors are raised as `HTTPException(400)` rather than FastAPI's default 422, by validating in the handler. Malformed JSON bodies also return 400.

### UI

- `src/lib/apis/model-access/index.ts` holds fetch helpers in the style of the other API clients.
- Personal Settings tab `model_access` ("Model access", slug `model-access`) shows:
  - "Available models": each model's name and description with a **Request access** button. The button opens a modal with a **Reason** textarea that counts characters and checks for 20 to 500, plus **Send request** and Cancel buttons. Server errors appear as a toast.
  - "My requests": each request shows model, status badge (Pending/Approved/Denied/Cancelled/Expired), reason, created date, decision note, and the expiry date if approved. Pending rows have a **Cancel** button.
  - After any action, both lists reload.
- Admin Settings tab `admin:access-requests` ("Access requests", slug `admin/access-requests`, in the "System" group next to Users and Groups) shows:
  - A status filter (Pending by default, or All/Approved/Denied/Cancelled/Expired) over a list, oldest first. Each row shows requester, model, reason, created date and status.
  - Pending rows have **Approve** and **Deny** buttons.
  - The Approve modal has an optional expiry date (default shown as 30 days, maximum 90), an optional Note, and an **Approve** button.
  - The Deny modal has a **Note** field and a **Deny** button.
- Both tabs are registered in `SettingsModal.svelte` and `settings-routes.ts`, with en-US strings added to `translation.json` following the existing `settings.personal.*` and `settings.admin.*` key patterns.

## Builder calls (settled during the design check)

- **"Can already use it"** means "would pass the existing model access check": owner, or `AccessGrants.has_access(..., permission='read')` through any principal (user, group including inherited groups, team, or anyone). The catalog uses the batch `get_accessible_resource_ids`.
- **When `BYPASS_MODEL_ACCESS_CONTROL` is on**, everyone can use everything. The catalog is empty, and `POST /requests` on an existing active model returns 409.
- **Contract (from the brief, exact):** the request object is `{id, model_id, model_name, user_id, user_name, reason, status, decision_note, decided_by, created_at, decided_at, expires_at}`, where `decided_by` is the deciding admin's user id. Bodies are `{model_id, reason}`, `{expires_at?, note?}` and `{note?}`. Success returns 200 with the request object. Errors use FastAPI's standard `{"detail": "..."}`.
- **`expires_at`** is an exact Unix timestamp. The Approve modal uses a `datetime-local` input in the admin's local time, defaulting to now plus 30 days, with `max` set to now plus 90 days. The server applies B9 to the exact value.

## Left to the builder

- Exact visual styling, matching neighbouring tabs such as Admin › Users and Groups.
- Whether the admin tab shows a pending count.
- Tests: backend tests of the rules through the API on a fresh SQLite DB, plus a manual browser check of both tabs.
