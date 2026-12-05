# Authentication implementation log

## 2026-12-05

Implemented PRD 01 authentication and roles.

### Changes

- Added `supabase/migrations/20261205000100_create_profiles.sql` with the `profiles` table, role constraint, `auth.users` trigger, and own-row select policy.
- Disabled authenticated-user insert, update, and delete access to `profiles`. New profiles are created only by the database trigger with the default `student` role.
- Added `/sign-up` and `/sign-in` pages and the `/api/auth/sign-up`, `/api/auth/sign-in`, and `/api/auth/sign-out` Route Handlers.
- Added `proxy.ts` to refresh Supabase sessions and enforce page and API redirects for signed-out users and role-based access for administrators.
- Added student `/dashboard` and administrator `/admin` entry pages with sign-out controls. Consultation features remain owned by PRDs 02 and 03.
- Raised the local Supabase Auth minimum password length to 8 characters.

### Verification

- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run build` passed after marking Supabase-backed pages as dynamic.
- `npx supabase migration up` applied the profiles migration to the local PostgreSQL database.
- `npx supabase db lint` reported no schema errors.
- A local PostgreSQL check confirmed the auth trigger creates a student profile, own-row reads work for `authenticated`, and authenticated insert, update, and delete attempts are denied.
- Full browser and HTTP auth-flow verification remains pending because the local Supabase Auth and API containers did not remain running after the database started.

## 2026-12-06

Updated [PRD 01](../PRD/01-authentication/README.md) to `In progress`. The migration and application flows are implemented, and the database and build checks above pass. Acceptance criteria 01-AC-01 through 01-AC-06 still need end-to-end HTTP and browser evidence, so the verification to-do remains open.
