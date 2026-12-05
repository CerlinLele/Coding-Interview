# 04 Setup and submission README

**Status** — Planned  
**Requirement** — [Assessment brief](../requirements.md), README  
**Depends on** — [01 Authentication and roles](../01-authentication/README.md), [02 Student dashboard and consultations](../02-student-dashboard/README.md), [03 Admin view](../03-admin-view/README.md)

[Back to PRD index](../README.md)

## Goal

The repository root `README.md` is enough for a reviewer to set up the app, understand the decisions, and inspect the database. It covers setup, assumptions, the implementation summary, migrations, and schema.

## Why

The brief requires those README sections, and the PRD index requires setup commands to name their operating systems. Windows and macOS or Linux alternatives are required wherever the commands differ. The current root README covers the bootstrap only.

## Scope

- Replace the bootstrap-oriented root `README.md` with the submission README once modules 01 through 03 are implemented. Keep the commands that already work: `npm ci`, `npx supabase start`, `npx supabase status`, copying `.env.example` to `.env.local`, and `npm run dev`.
- State the supported runtime next to the commands: Node.js 22.13 or newer, npm, and Docker with a Linux engine. Name PowerShell for the Windows copy command and `cp` for macOS and Linux, as the current README already does.
- Document the local URLs: the app at `http://localhost:3000`, Supabase Studio at `http://127.0.0.1:54323`, and Postgres on port `54322`. Tell the reviewer to put the publishable key from `npx supabase status` in `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and to keep service-role keys out of the browser and out of git.
- Add a reviewer path that does not depend on reading the PRDs:
  - Sign up, which creates a student, and land on `/dashboard`.
  - Book, reschedule, cancel, and mark complete and incomplete.
  - Promote that user, or a second user, with the exact SQL update against `profiles.role`.
  - Sign in as that admin and open `/admin`.
  - Sign out.
- Assumptions and justifications, written as decisions rather than a diary:
  - Roles live in `profiles`, not in a client-writable field. See [01 Authentication and roles](../01-authentication/README.md).
  - Mutations go through Route Handlers. No feature Server Actions were added.
  - RLS and the Route Handler both enforce ownership and the admin read. The service-role key is not used for user requests.
  - Cancel keeps the row and sets `cancelled`.
  - Names and reason belong to the consultation, not the account.
  - Timestamps are UTC in the database and local in the browser.
- Implementation summary, in one short section: Next.js 16 App Router, TypeScript, Tailwind, Supabase Auth, the tables each module owns, and the route map for `/sign-up`, `/sign-in`, `/dashboard`, `/admin`, and the `/api/auth`, `/api/consultations`, and `/api/admin/consultations` handlers.
- Database section: list each file in `supabase/migrations` in apply order, state the schema for `profiles`, `consultations`, and `consultation_admin_rows`, and give the command `npx supabase db reset` as the way to reapply migrations on a disposable local database. Mention that reset deletes local data.
- Point at `docs/PRD/README.md` for acceptance criteria. Do not copy the PRDs into the root README.

## Out of scope

- Changing application behavior. Modules 01 through 03 own the product rules. This module only documents the result.
- A hosted Supabase project, CI, or a production deploy. Local Docker is the setup the reviewer runs.
- Rewriting `docs/CHANGELOG/bootstrap-log.md`. That log stays the history of the bootstrap.

## Acceptance criteria

- [ ] **04-AC-01** Given a clean clone and Docker running, when a reviewer follows the root README from `npm ci` through `npm run dev`, then the app answers on `http://localhost:3000` and sign-up works. Evidence — pending. Run the documented steps on a machine that has not started the stack, and record the operating system.
- [ ] **04-AC-02** Given the root README, when a reviewer looks for environment setup, then every command that differs by operating system is labeled Windows or macOS/Linux and an alternative is present. Evidence — pending. Read the setup section and check the copy step and any later shell-specific command.
- [ ] **04-AC-03** Given the root README, when a reviewer looks up the data model, then they can find the assumptions, the implementation summary, every migration file name, the `profiles` and `consultations` columns, the admin view, and the SQL used to grant `admin`. Evidence — pending. Read the README against `supabase/migrations` and confirm the names match.

## Open questions and decisions

| Question | Decision or assumption | Status |
| --- | --- | --- |
| Which file is the submission README? | The repository root `README.md`. The PRDs stay the build spec and are linked, not pasted. | Decided |
| When is it rewritten? | After modules 01 through 03 exist, so the schema section names real migration files instead of planned ones. | Decided |
| How does a reviewer become an admin? | The README includes one SQL update. The app does not grow an admin-invite screen for this. | Decided |

## To-do

- [ ] **1.** Wait until the migrations and routes from modules 01 through 03 are in the tree.
- [ ] **2.** Rewrite the root README with the setup, assumptions, summary, migration list, schema, and admin SQL above.
- [ ] **3.** Follow the README once and record 04-AC-01 through 04-AC-03 here and in the PRD index.
