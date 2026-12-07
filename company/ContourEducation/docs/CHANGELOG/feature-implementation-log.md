# Feature implementation log

## 2026-12-05

Implemented the student dashboard and consultation management described in [PRD 02](../PRD/02-student-dashboard/README.md).

- Added the consultations migration, validation rules, row-level security policies, student dashboard, and Route Handlers for listing, booking, rescheduling, cancellation, and completion updates.
- Verified owner-only reads and cross-owner mutation rejection, input validation, rescheduling, cancellation, and completion state transitions against the local API and database.
- 02-AC-01 and 02-AC-03 through 02-AC-07 have API or database evidence. The API and database portion of 02-AC-02 is verified, but the rendered dashboard time range still needs browser verification, so the module remains `In progress`.

## 2026-12-06

Implemented the read-only administrator consultation list described in [PRD 03](../PRD/03-admin-view/README.md).

- Added the admin-only database policy and view, the `/admin` page, and `GET /api/admin/consultations`.
- Verified method restrictions, signed-out and student access controls, and returned consultation data using local requests and database checks.
- 03-AC-02 through 03-AC-04 are verified. The list API returned all test consultations and the page returned HTTP 200, but the hydrated table still needs browser verification for 03-AC-01. The module remains `In progress`.

Updated the root submission guide for [PRD 04](../PRD/04-setup-readme/README.md) with setup instructions, reviewer walkthrough, route map, implementation decisions, migration order, schema, and admin-role SQL.

- Verified the documented environment variables and OS-specific commands, migration and schema details, and implementation references. Evidence is recorded for 04-AC-02, 04-AC-03, and 04-AC-05.
- A clean-state setup and the full reviewer walkthrough remain unverified for 04-AC-01 and 04-AC-04. The module remains `In progress`.

Added [PRD 06](../PRD/06-auth-form-feedback/README.md) for the sign-in and sign-up form. It covers a password visibility toggle, a visible 8-character password hint on sign-up, field errors linked to their inputs with `aria-invalid` and `aria-describedby`, and restoring the submit button after a failed request, including a network failure. The form sets `noValidate`, so the browser tooltip no longer blocks submit and the handler's field error is what the visitor sees. Status is `Planned`. Nothing is implemented yet.

## 2026-12-07

Completed the shared sign-in and sign-up form feedback changes. [PRD 06](../PRD/06-auth-form-feedback/README.md)

- Added a keyboard-accessible password visibility control on both pages and an 8-character hint on sign-up.
- Enabled server validation feedback by setting `noValidate`. Field errors are announced as alerts and linked to their inputs with `aria-invalid` and `aria-describedby`.
- Restored the submit button and preserved input after HTTP errors, rejected requests, and non-JSON responses. Successful submissions keep the button disabled through redirect.
- Verified all five acceptance criteria in Playwright using real HTTP 400 validation responses, a mocked successful retry, and simulated failures. `npm run lint`, `npm run typecheck`, and `npm run build` passed.
