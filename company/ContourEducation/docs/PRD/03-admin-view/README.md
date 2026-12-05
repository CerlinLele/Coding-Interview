# 03 Admin view

**Status** - In progress
**Requirement** — [Assessment brief](../requirements.md), Admin View  
**Depends on** — [01 Authentication and roles](../01-authentication/README.md), [02 Student dashboard and consultations](../02-student-dashboard/README.md)

[Back to PRD index](../README.md)

## Goal

An admin can open one read-only list of every consultation in the system. A student cannot open that list or read its data.

## Why

The brief asks for an Admin role that can see all consultations, and it says read-only access is enough. The role check has to hold on the page and on the API, not only by hiding a link.

## Scope

- `GET /admin` renders every consultation. Columns are student email, first name, last name, reason, local date and time, and status. Email comes from `auth.users` through a view that an admin can read. The page does not include book, reschedule, cancel, or completion controls.
- The page reads `GET /api/admin/consultations`. That handler loads the session, reads `profiles.role`, and continues only when the role is `admin`. It uses the user-scoped Supabase server client, not the service-role key.
- The response includes rows in every status, ordered by `starts_at` descending. The local API row cap is 1000. Empty results render an empty state, not an error.
- RLS adds one admin select policy on `consultations`: the authenticated role may select every row when `profiles.role` for `auth.uid()` is `admin`. Students keep the own-row policies from [02 Student dashboard and consultations](../02-student-dashboard/README.md). Admins do not receive insert, update, or delete on `consultations`.
- There is no admin write Route Handler. `POST`, `PATCH`, and `DELETE` on `/api/admin/consultations` return HTTP 405.
- A signed-out request redirects to `/sign-in` for the page and returns HTTP 401 for the API, as [01 Authentication and roles](../01-authentication/README.md) specifies. A signed-in student receives HTTP 403 for both the page and the API, with no consultation body.
- Knowing a consultation id does not give an admin a mutation path in this module. An admin who calls the student mutation routes is outside this module. Those routes still update only rows owned by the caller, so an admin who owns nothing changes nothing.

## Out of scope

- Creating, editing, or deleting consultations as an admin.
- Promoting users, inviting admins, or editing `profiles` in the UI. Role assignment stays the SQL step in [01 Authentication and roles](../01-authentication/README.md).
- Search, filters, pagination controls, and export. The list is the whole table up to the 1000-row cap.
- Student dashboard behavior. [02 Student dashboard and consultations](../02-student-dashboard/README.md) owns it.

## Acceptance criteria

- [ ] **03-AC-01** Given an admin and consultations owned by at least two students, when the admin opens /admin, then every stored consultation is listed with student email, both names, reason, date and time, and status. Evidence shows the API returned all five stored consultations, including three temporary rows from two students, in descending start-time order, and the page returned HTTP 200. A browser check of the hydrated table is still pending.
- [x] **03-AC-02** Given a signed-in admin, when they send POST, PATCH, or DELETE to /api/admin/consultations, then each response is HTTP 405 and no consultation row changes. Evidence from local tests shows all three methods returned HTTP 405. Before and after database fingerprints of consultation ids and updated_at values were identical.
- [x] **03-AC-03** Given a signed-in student, when they open /admin or call GET /api/admin/consultations, then both requests return HTTP 403 without consultation fields. A direct Supabase select as that student still returns only their own rows. Evidence from local tests shows the page and API returned HTTP 403, the API body contained no consultation data, a direct PostgREST select returned only two rows owned by that account, and direct access to the admin view returned zero rows.
- [x] **03-AC-04** Given no session, when a visitor calls GET /api/admin/consultations, then the response is HTTP 401. When they open /admin, they are redirected to /sign-in. Evidence from local tests shows the API returned HTTP 401 and the page redirected with HTTP 307 to /sign-in.

## Open questions and decisions

| Question | Decision or assumption | Status |
| --- | --- | --- |
| Is the admin list allowed to write? | No. The brief says read-only is sufficient. The admin API exposes GET only, and RLS grants admins select only. | Decided |
| How does the admin query cross `auth.users`? | A `consultation_admin_rows` view, readable by the authenticated role only where the caller is an admin, exposes the booking columns plus student email. The page does not query `auth.users` from the browser. | Decided |
| Should RLS be used? | Yes, together with the Route Handler role check. The brief allows another method if justified. Using both keeps a stolen publishable key from bypassing the page. | Decided |
| What if the admin also booked something? | The admin list shows it with everyone else's rows. The student mutation routes still touch only the caller's own rows. | Decided |

## To-do

- [x] **1.** Add the admin select policy and the consultation_admin_rows view in a migration that runs after the consultations table.
- [x] **2.** Add /admin and GET /api/admin/consultations, and rely on Next.js to return HTTP 405 for unsupported methods.
- [ ] **3.** Complete browser verification of the hydrated admin list. AC-02 through AC-04 are verified. Record the remaining evidence here and in the PRD index.
