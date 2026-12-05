# 04 Setup and submission README

**Status** — In progress
**Requirement** — [Assessment brief](../requirements.md), README
**Depends on** — [01 Authentication and roles](../01-authentication/README.md), [02 Student dashboard and consultations](../02-student-dashboard/README.md), [03 Admin view](../03-admin-view/README.md)

[Back to PRD index](../README.md)

## Goal

The repository root `README.md` gives a reviewer everything needed to set up the local app, exercise its main flows, understand the implementation decisions, and inspect the database schema without reading the PRDs first.

## Why

The assessment requires setup instructions, assumptions and justifications, an implementation summary, database migrations, and schema. The README must identify the operating system for commands that differ and provide both Windows and macOS/Linux alternatives where needed.

## Scope

- Update the root `README.md` from its bootstrap overview into the submission guide. Keep the setup workflow based on `npm ci`, `npx supabase start`, `npx supabase status`, copying `.env.example` to `.env.local`, and `npm run dev`, and verify the commands before calling them tested.
- State the prerequisites next to setup: Node.js 22.13 or newer, npm, and Docker running with a Linux engine. Label the Windows copy command as PowerShell and the macOS/Linux command as `cp`. Other setup commands are the same on both platforms.
- Explain that `NEXT_PUBLIC_SUPABASE_URL` uses the local API URL and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` uses the publishable key reported by `npx supabase status`. The app does not need a service-role key. Do not put a service-role or secret key in a `NEXT_PUBLIC_*` variable, browser code, or a committed file.
- List the app URL (`http://localhost:3000`), Supabase Studio (`http://127.0.0.1:54323`), and PostgreSQL port (`54322`). Mention that first startup may download Docker images and give the command to stop the local Supabase stack.
- Add a reviewer walkthrough that covers account creation, booking and managing a consultation, promoting an account with SQL, viewing the admin list, and signing out.
- Summarize the product and security decisions in the README: roles live in `profiles`; mutations use Route Handlers; a user-scoped Supabase client and RLS enforce access; cancellation preserves the row; names and reason are consultation fields; timestamps are stored in UTC and displayed in the browser's local timezone.
- Include a short implementation summary with the actual framework and library versions, the page and API route map, and the database objects owned by modules 01 through 03. The current package versions are Next.js 16.5.0, React 19.3.1, Tailwind CSS 4.3.3, `@supabase/ssr` 0.12.7, and `@supabase/supabase-js` 2.120.0. TypeScript is in the 5.x line.
- List all files in `supabase/migrations` in apply order and document the columns and key constraints of `profiles`, `consultations`, and the admin view `consultation_admin_rows`.
- Document `npx supabase db reset` as the local migration reapply command and warn that it deletes local database data. Link to `docs/PRD/README.md` for acceptance criteria instead of copying the PRDs into the root README.

### Reviewer walkthrough

The root README should give these steps in order:

1. Sign up with a new email. Confirm that the account receives the `student` role and lands on `/dashboard`.
2. Book a consultation with a future date and time. Reschedule it, mark it complete and incomplete, then cancel it.
3. Promote the test account in Supabase Studio's SQL Editor with the query below, replacing the example email with the address used at sign-up.

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (
     select id
     from auth.users
     where email = 'reviewer@example.com'
   );
   ```

4. Sign out and back in so the app reads the updated role, then open `/admin` and confirm the consultation list is read-only.
5. Sign out.

### Route map

The root README should identify these implemented routes:

| Purpose | Route | Method |
| --- | --- | --- |
| Sign up | `/sign-up`, `/api/auth/sign-up` | Page, `POST` |
| Sign in | `/sign-in`, `/api/auth/sign-in` | Page, `POST` |
| Sign out | `/api/auth/sign-out` | `POST` |
| Student dashboard | `/dashboard` | Page |
| List or book consultations | `/api/consultations` | `GET`, `POST` |
| Reschedule or change completion | `/api/consultations/:id` | `PATCH` |
| Cancel a consultation | `/api/consultations/:id/cancel` | `POST` |
| Admin list | `/admin`, `/api/admin/consultations` | Page, `GET` |

State that `profiles` belongs to module 01, `consultations` belongs to module 02, and the admin view belongs to module 03. The admin API is read-only.

### Database reference

List migrations in their application order.

1. `20261205000100_create_profiles.sql` creates `profiles` with `id uuid primary key` referencing `auth.users(id)` with cascading delete, `role text not null` (default `student`, constrained to `student` or `admin`), and `created_at timestamptz not null` (default `now()`).
2. `20261205000200_create_consultations.sql` creates `consultations` with `id uuid primary key default gen_random_uuid()`, `student_id uuid not null` referencing `auth.users(id)` with cascading delete, `first_name text not null`, `last_name text not null`, `reason text not null`, `starts_at timestamptz not null`, `ends_at timestamptz not null`, `status text not null` (default `scheduled`, constrained to `scheduled`, `completed`, or `cancelled`), and `created_at` and `updated_at` as `timestamptz not null` (default `now()`). Document the valid time interval, trimmed name limits of 1–80 characters, reason limit of 1–1000 characters, future-start rule, cancellation behavior, and row-level security policies.
3. `20261205000300_admin_consultation_view.sql` adds the admin select policy and the read-only `consultation_admin_rows` view. Document its columns and types. Include `id uuid`, `student_email` from `auth.users`, `first_name text`, `last_name text`, `reason text`, `starts_at timestamptz`, `ends_at timestamptz`, and `status text`. Explain that the view is restricted to admins.

## Out of scope

- Changing application behavior. Modules 01 through 03 own the product rules. This module documents the implemented result.
- A hosted Supabase project, CI, or a production deployment. The reviewer setup uses local Docker.
- Rewriting `docs/CHANGELOG/bootstrap-log.md`, which remains the history of the bootstrap.

## Acceptance criteria

- [ ] **04-AC-01** Given a clean clone, the stated prerequisites, and a running Docker engine, when a reviewer follows the root README setup, then the app responds at `http://localhost:3000` and a new account can sign up and reach `/dashboard`. Evidence — lint, typecheck, and production build pass. Clean-clone startup and sign-up remain unverified because the local Supabase stack was already running during this review. Run the documented steps from a clean local state and record the operating system and Node.js version.
- [x] **04-AC-02** Given the root README, when a reviewer follows environment setup, then the required Supabase URL and publishable key are identified, secret-key handling is clear, and commands that differ by operating system are labeled and include the Windows and macOS/Linux alternatives. Evidence — checked the variable names against `.env.example` and confirmed the PowerShell and macOS/Linux copy commands are both documented.
- [x] **04-AC-03** Given the root README, when a reviewer checks the data model, then it lists every migration file in apply order, documents all columns for `profiles`, `consultations`, and `consultation_admin_rows`, and includes the SQL to grant the admin role. Evidence — compared the migration names and schema fields with all three files in `supabase/migrations`.
- [ ] **04-AC-04** Given the root README, when a reviewer follows the walkthrough, then they can create an account, exercise consultation management, promote an account locally, and view the admin list. Evidence — walkthrough remains unverified. Complete the flow and record any environment or browser-specific issue.
- [x] **04-AC-05** Given the root README, when a reviewer looks for implementation context, then they can find the assumptions, security justifications, stack summary, route map, local service URLs, and a link to the PRD acceptance criteria. Evidence — checked the implementation summary, route table, service URLs, decisions, and PRD links against the current modules and assessment brief.

## Open questions and decisions

| Question | Decision or assumption | Status |
| --- | --- | --- |
| Which file is the submission README? | The repository root `README.md`. Keep the PRDs as the build specification and link to them instead of duplicating them. | Decided |
| When can it name migrations and routes? | The migration files and feature routes now exist. Document their actual names and verify the walkthrough before marking this module done. | Decided |
| How does a reviewer become an admin? | The README includes one SQL update against `profiles.role`. The app does not add an admin-invite screen. | Decided |
| Is a service-role key required? | No. The app uses the signed-in user's session and publishable key, with RLS policies protecting data access. | Decided |

## To-do

- [x] **1.** Confirm that the migration files and page/API routes from modules 01 through 03 exist so the README can describe the implementation.
- [x] **2.** Update the root README with the verified setup, reviewer walkthrough, assumptions, implementation summary, migration list, schema, and admin SQL.
- [ ] **3.** Run the documented setup from a clean state and complete the reviewer walkthrough. Record evidence for 04-AC-01 and 04-AC-04 here, then update the PRD index with the final status.
