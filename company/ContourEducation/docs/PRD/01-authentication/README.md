# 01 Authentication and roles

**Status** — In progress
**Requirement** — [Assessment brief](../requirements.md), Authentication and Admin View  
**Depends on** — None

[Back to PRD index](../README.md)

## Goal

A visitor can create an account, sign in, and sign out. Every account has exactly one role, `student` or `admin`. The application uses that role to choose the home page and to reject access that the role does not allow.

## Why

The brief requires login, logout, and sign-up, and it asks for a visible role model so an administrator can be distinguished from a student. Later modules rely on a verified user id and role before they read or change consultations.

## Scope

- Email and password sign-up, sign-in, and sign-out through Route Handlers. The handlers use the cookie-based Supabase server client in `lib/supabase/server.ts`. Pages do not call Supabase Auth directly, and this module does not add Server Actions.
- Routes:
  - `GET /sign-up` and `POST /api/auth/sign-up` with `email` and `password`.
  - `GET /sign-in` and `POST /api/auth/sign-in` with `email` and `password`.
  - `POST /api/auth/sign-out`.
- A successful sign-up creates a Supabase Auth user and a `profiles` row with `role = 'student'`. The role is not accepted from the request body.
- Password length is at least 8 characters. Email must be a non-empty address Supabase Auth accepts. Invalid input returns HTTP 400 with a field error and creates no user. Wrong credentials return HTTP 401 without saying which field was wrong.
- Email confirmation stays off, matching `auth.email.enable_confirmations` in `supabase/config.jsonc`, so local sign-up can sign in immediately. The local Site URL is `http://127.0.0.1:3000`, and the configured additional redirect URL is `https://127.0.0.1:3000`. Add the exact app origin and confirmation callback URL to the local redirect allow-list when using a different URL. Local email is captured at `http://127.0.0.1:54324`. Hosted Supabase projects have separate Site URL and Redirect URLs settings in the Dashboard. Enabling confirmation also requires a confirmation-pending state and a callback handler in the app.
- A database trigger on `auth.users` inserts `profiles`. The client cannot insert or change its own role. Promoting a user to `admin` is a local SQL update, documented in [04 Setup and submission README](../04-setup-readme/README.md). There is no admin-management screen.
- `profiles` columns: `id uuid` primary key referencing `auth.users(id)` with `on delete cascade`, `role text not null` constrained to `student` or `admin` and defaulting to `student`, and `created_at timestamptz not null` defaulting to `now()`.
- Row Level Security is enabled on `profiles`. An authenticated user can select only their own row. No authenticated role can insert, update, or delete `profiles`. The trigger runs as the table owner and is the only insert path.
- `proxy.ts` refreshes the Supabase session on matched requests. It is the Next.js 16 request proxy, not a deprecated `middleware.ts`.
- Signed-out visitors who open `/dashboard` or `/admin` are redirected to `/sign-in`. The same visitors who call `/api/consultations` or `/api/admin/consultations` receive HTTP 401.
- A signed-in student who opens `/admin` or calls `/api/admin/consultations` receives HTTP 403. A signed-in user who opens `/sign-in` or `/sign-up` is redirected to `/dashboard` for a student and `/admin` for an admin.
- Sign-out clears the session cookies and redirects to `/sign-in`.

## Out of scope

- Consultation booking, rescheduling, cancellation, and completion. [02 Student dashboard and consultations](../02-student-dashboard/README.md) owns those.
- The admin consultation list. [03 Admin view](../03-admin-view/README.md) owns that page and its read API.
- Password reset and confirmation emails. [05 Account recovery](../05-account-recovery/README.md) owns the forgot-password flow, the reset flow, and sending and resending the confirmation email.
- Email change, OAuth, multi-factor authentication, and inviting or demoting admins in the UI.
- Password visibility, the sign-up password hint, linking a field error to its input, and restoring the form after a failed submit. [06 Auth form feedback](../06-auth-form-feedback/README.md) owns those.
- Styling beyond a usable form. A component library can be chosen during implementation.

## Acceptance criteria

- [ ] **01-AC-01** Given a signed-out visitor and a new email, when they submit sign-up with a password of at least 8 characters, then they have a session, a `profiles` row with role `student`, and they land on `/dashboard`. Evidence — pending. Sign up through the form, then confirm the session and `select role from profiles where id = auth.uid()`.
- [ ] **01-AC-02** Given an existing user, when they submit the correct email and password on `/sign-in`, then they land on `/dashboard` as a student and `/admin` as an admin. Evidence — pending. Sign out, sign in again, and confirm the destination matches `profiles.role`.
- [ ] **01-AC-03** Given a signed-in user, when they sign out, then the session cookies are gone and a following request to `/dashboard` redirects to `/sign-in`. Evidence — pending. Sign out, then request `/dashboard` without following the redirect.
- [ ] **01-AC-04** Given a sign-up request that includes `role: "admin"` or any other role field, when the handler creates the account, then `profiles.role` is still `student`. Given a password shorter than 8 characters or a malformed email, when they submit, then the response is HTTP 400 and no `auth.users` row is created. Evidence — pending. Call `POST /api/auth/sign-up` with an extra role field and with invalid input.
- [ ] **01-AC-05** Given no session, when a visitor opens `/dashboard` or `/admin`, then the response redirects to `/sign-in`. When they call a consultation or admin API, the response is HTTP 401. Evidence — pending. Repeat the requests with an empty cookie jar.
- [ ] **01-AC-06** Given a signed-in student, when they open `/admin` or call `GET /api/admin/consultations`, then the response is HTTP 403 and no consultation rows are returned. Evidence — pending. Sign in as a student and request both URLs.

## Open questions and decisions

| Question | Decision or assumption | Status |
| --- | --- | --- |
| Where does the role live? | A `profiles` table keyed by `auth.users.id`. The sign-up request cannot set it. JWT app metadata is not the source of truth, because the client must not be able to grant `admin`. | Decided |
| How is the first admin created? | After sign-up, a local SQL update sets `profiles.role` to `admin`. The submission README gives that statement. There is no in-app promotion flow. | Decided |
| Are Server Actions allowed? | No new Server Actions. Auth mutations go through Route Handlers, as the brief prefers APIs. | Decided |
| Which request boundary refreshes the session? | Root `proxy.ts`, because Next.js 16 renames the middleware convention to proxy. | Decided |
| Is email confirmation required? | No. Local `enable_confirmations` is already false, so a reviewer can sign up without reading mail. | Decided |

## To-do

- [x] **1.** Add the `profiles` migration, the role check, the insert trigger, and the select-own RLS policy.
- [x] **2.** Add the sign-up, sign-in, and sign-out pages and Route Handlers, plus `proxy.ts` session refresh and the redirects above.
- [ ] **3.** Verify 01-AC-01 through 01-AC-06 and record the evidence here and in the PRD index.
