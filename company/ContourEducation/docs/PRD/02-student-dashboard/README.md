# 02 Student dashboard and consultations

**Status** — In progress
**Requirement** — [Assessment brief](../requirements.md), Student Dashboard  
**Depends on** — [01 Authentication and roles](../01-authentication/README.md)

[Back to PRD index](../README.md)

## Goal

A signed-in student can see only their own consultations and can book, reschedule, cancel, and mark each one complete or incomplete.

## Why

The brief asks for a student dashboard that lists consultations and supports those four management actions. The booking form must capture first name, last name, a reason, and the consultation start and end date and time.

## Scope

- `GET /dashboard` lists the signed-in student's consultations. Each row shows first name, last name, reason, local date and time range, and status. The page is reachable only with a session. [01 Authentication and roles](../01-authentication/README.md) defines the redirect.
- The dashboard loads data from `GET /api/consultations`. Mutations use `POST /api/consultations`, `PATCH /api/consultations/:id`, and `POST /api/consultations/:id/cancel`. Pages do not write to the database, and this module does not add Server Actions.
- `consultations` columns:
  - `id uuid` primary key, default `gen_random_uuid()`.
  - `student_id uuid not null` referencing `auth.users(id)` with `on delete cascade`.
  - `first_name text not null`, `last_name text not null`, and `reason text not null`.
  - `starts_at timestamptz not null` and `ends_at timestamptz not null`, with a check constraint requiring `starts_at < ends_at`.
  - `status text not null` constrained to `scheduled`, `completed`, or `cancelled`, default `scheduled`.
  - `created_at` and `updated_at` as `timestamptz not null`, default `now()`.
- First name and last name are the people named on the booking. They are not copied from the account, and the account has no display-name field. After trim, each name is 1 to 80 characters. Reason is 1 to 1000 characters after trim. Values that still contain control characters are rejected.
- `starts_at` and `ends_at` are stored in UTC. The form submits ISO timestamps for both. New bookings and reschedules must have a `starts_at` strictly in the future relative to server time, and `ends_at` must be later than `starts_at`. The dashboard renders both timestamps in the browser's local timezone.
- Status meanings: `scheduled` is an active booking and is incomplete. `completed` is complete. `cancelled` is cancelled and stays in the list. The dashboard returns every status for the signed-in student, ordered by `starts_at` descending. The local API row cap is 1000, from `api.max_rows` in `supabase/config.jsonc`.
- `POST /api/consultations` requires `starts_at` and `ends_at`, and sets `student_id` from the session. A client-supplied `student_id` or `status` is ignored. The new row has status `scheduled`.
- `PATCH /api/consultations/:id` accepts `starts_at`, `ends_at`, or both to reschedule. When either timestamp is supplied, the resulting `starts_at` and `ends_at` must form a valid interval with a future start. It also accepts `completed` true or false to mark complete or incomplete. Complete sets `completed`. Incomplete sets `scheduled`. A student cannot change `student_id`. A cancelled row cannot be rescheduled or toggled. A completed row can be marked incomplete or rescheduled. Rescheduling does not change a `completed` status.
- `POST /api/consultations/:id/cancel` sets `cancelled`. Cancelling an already cancelled row returns HTTP 409 and leaves the row unchanged. There is no hard delete.
- Ownership is enforced twice. The Route Handler filters by the session user id, and RLS lets the authenticated role select, insert, and update only rows whose `student_id` is `auth.uid()`. Inserts must use that same id. Updates cannot change `student_id`. The authenticated role has no delete privilege.
- A missing id, or another student's id, returns HTTP 404 so the response does not reveal that the row exists. Validation failure returns HTTP 400 with a field error and writes nothing. An unauthenticated call returns HTTP 401.
- `updated_at` changes on every successful update and cancel.

## Out of scope

- Listing every student's consultations. [03 Admin view](../03-admin-view/README.md) owns that read-only view.
- Creating the account or assigning roles. [01 Authentication and roles](../01-authentication/README.md) owns both.
- Teachers, courses, payments, email reminders, and recurring bookings.
- Editing the name or reason after booking. Reschedule changes only the start and/or end time. A student who needs a different reason cancels and books again.

## Acceptance criteria

- [x] **02-AC-01** Given two students who each have consultations, when student A opens `/dashboard`, then the list contains only student A's rows and the response from `GET /api/consultations` contains no row with another `student_id`. Evidence — verified with two temporary local accounts. Each GET response contained only its owner's row, and cross-owner mutations returned 404.
- [ ] **02-AC-02** Given a signed-in student, when they submit a first name, last name, reason, a future `starts_at`, and a later `ends_at`, then a `scheduled` row exists with that student's `student_id` and both timestamps, and the dashboard shows the time range. Evidence — the authenticated API flow verified the saved row, owner id, status, and timestamps. Browser visual verification of the rendered local-time range remains pending because the browser-control surface was unavailable.
- [x] **02-AC-03** Given a signed-in student, when they omit a required field, submit a past `starts_at`, submit an `ends_at` that is not later than `starts_at`, or exceed a length limit, then the response is HTTP 400 and no row is inserted or changed. Evidence — verified missing-field, past-start, reversed-range, and overlength requests returned 400. The owner's row count remained unchanged.
- [x] **02-AC-04** Given a `scheduled` or `completed` consultation owned by the student, when they reschedule either time boundary and the resulting `starts_at` is in the future and `ends_at` is later than `starts_at`, then the time range and `updated_at` reflect the change and the status stays the same. An invalid interval or a cancelled row does not change. Evidence — verified end-only rescheduling of a scheduled row and start-only rescheduling of a completed row. The completed status remained unchanged, `updated_at` advanced, invalid past starts returned 400, and cancelled rows returned 409.
- [x] **02-AC-05** Given a `scheduled` consultation owned by the student, when they cancel it, then the status becomes `cancelled` and the row remains. Cancelling it again returns HTTP 409. Evidence — verified cancellation returned 200, the row remained in GET results as cancelled, and a repeat returned 409.
- [x] **02-AC-06** Given a `scheduled` consultation owned by the student, when they mark it complete and then incomplete, then the status moves from `scheduled` to `completed` and back. The same toggle on a cancelled row returns HTTP 409 and leaves `cancelled`. Evidence — verified `scheduled` → `completed` → `scheduled`; a cancelled-row toggle returned 409.
- [x] **02-AC-07** Given student B's consultation id, when student A calls the patch or cancel endpoint, then the response is HTTP 404 and student B's row is unchanged. Evidence — verified both cross-owner PATCH and cancel returned 404, and student A's row remained scheduled.

## Open questions and decisions

| Question | Decision or assumption | Status |
| --- | --- | --- |
| Do first and last name belong to the account? | No. They are fields on the consultation, because the brief puts them on the booking form and not on the profile. | Decided |
| Does cancel delete the row? | No. Cancel sets `status` to `cancelled` so the student and the admin still see it. | Decided |
| What does incomplete mean? | `scheduled`. Complete means `completed`. A third status is reserved for cancel, so completion and cancellation do not overwrite each other. | Decided |
| Can a student edit the reason later? | No. Only the time, the completion flag, and cancellation are in the brief. | Decided |
| Which timezone is stored? | `starts_at` and `ends_at` use `timestamptz` in UTC. The browser formats them locally. The server judges "in the future" with its own clock. | Decided |

## To-do

- [x] **1.** Add the `consultations` migration, checks, grants, and RLS policies for own-row select, insert, and update.
- [x] **2.** Add `/dashboard` and the consultation Route Handlers, including validation and the status rules above.
- [ ] **3.** Complete the browser-level visual check of the hydrated dashboard's local-time display.

The local migration and authenticated API flow passed. The remaining verification is a visual check of the hydrated dashboard's local-time display.
