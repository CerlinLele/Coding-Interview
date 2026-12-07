# PRD index — Mini LMS

Use this index to track the scope, build order, and acceptance criteria for the mini LMS. The [assessment brief](requirements.md) contains the full requirements. Copy the [sub-PRD template](_template/README.md) into a numbered folder such as `01-authentication/README.md`, then link the new document from the table below.

## Project overview

Students can sign up, sign in, and manage their own consultations from a dashboard. Administrators can view all consultations in a read-only list. The required stack is Next.js 15 or 16 with the App Router, TypeScript, and Supabase with `supabase-js`, `supabase-ssr`, and PostgreSQL. The brief prefers APIs over Server Actions.

## Sub-PRDs in suggested build order

| # | PRD | Brief requirement | Depends on | Status |
| --- | --- | --- | --- | --- |
| 01 | [Authentication and roles](01-authentication/README.md) | Sign-up, sign-in, sign-out, role enforcement | — | In progress |
| 02 | [Student dashboard and consultations](02-student-dashboard/README.md) | List, book, reschedule, cancel, and update completion | 01 | In progress |
| 03 | [Admin view](03-admin-view/README.md) | Read-only list of all consultations | 01, 02 | In progress |
| 04 | [Setup and submission README](04-setup-readme/README.md) | Setup with OS-specific commands, assumptions, implementation summary, migrations, and schema | 01–03 | In progress |
| 05 | [Account recovery](05-account-recovery/README.md) | Password reset, and sending and resending the confirmation email | 01 | Planned |
| 06 | [Auth form feedback](06-auth-form-feedback/README.md) | Password visibility, password hint, field-linked errors, and submit recovery | 01 | Done |

Playwright verified 06-AC-01 through 06-AC-05 using both auth pages, real HTTP 400 validation responses, a mocked successful retry, and simulated request failures. [PRD 06 acceptance evidence](06-auth-form-feedback/README.md#acceptance-criteria)

## Overall acceptance criteria

- [ ] **AC-01** A user can sign up, sign in, and sign out. Module 01.
- [x] **AC-02** A student can view and manage only their own consultations. Module 02.
- [x] **AC-03** A student can book a consultation with a first name, last name, reason, date, and time. Module 02.
- [x] **AC-04** A student can reschedule or cancel an existing consultation and mark it complete or incomplete. Module 02.
- [ ] **AC-05** An administrator can view all consultations in a read-only list. A student cannot access the admin view or its data. Modules 01 and 03.
- [x] **AC-06** The submission README covers setup, assumptions and justifications, the implementation summary, database migrations, and schema. Setup commands identify their supported operating systems and provide alternatives for Windows and macOS/Linux when commands differ. Module 04. Evidence — verified in the root README and recorded under 04-AC-02, 04-AC-03, and 04-AC-05.

## Status tracking

Use `Planned` before implementation starts, `In progress` while implementation or verification remains, `Blocked` when an unresolved dependency prevents progress, and `Done` once every acceptance criterion is verified and no to-dos remain. Mark an acceptance criterion complete when its sub-PRD links to a test result or records a manual verification. Update the index when the corresponding sub-PRD changes status.
