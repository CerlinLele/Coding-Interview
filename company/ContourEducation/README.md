# Contour LMS

Contour LMS is a mini LMS for student consultation bookings. Students manage their own consultations, while admins can inspect the system-wide list. The project uses Next.js 16 App Router, TypeScript, Tailwind CSS, and Supabase Auth with PostgreSQL.

The [assessment brief](docs/PRD/requirements.md) describes the requirements. The [PRD index](docs/PRD/README.md) links to acceptance criteria and implementation decisions. The [bootstrap log](docs/CHANGELOG/bootstrap-log.md) records the initial setup.

## Prerequisites

- Node.js 22.13 or newer and npm.
- Docker Desktop or another Docker engine running with Linux containers.

Run the following commands from the directory containing this README.

## Local setup

Install dependencies and start the local Supabase stack.

```sh
npm ci
npx supabase start
npx supabase status
```

Copy the environment template.

Windows with PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS or Linux:

```sh
cp .env.example .env.local
```

In `.env.local`, set the local API URL and publishable key reported by `npx supabase status`.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key-from-supabase-status>
```

Use the value named `PUBLISHABLE_KEY` in the status output. The application uses this key with the signed-in user's session and row-level security. It does not require a service-role key. Never put a secret or service-role key in a `NEXT_PUBLIC_*` variable, browser code, or a committed file.

Start the application.

```sh
npm run dev
```

Open `http://localhost:3000`. Local Supabase services use these addresses.

| Service | Address | Purpose |
| --- | --- | --- |
| Application | `http://localhost:3000` | Student and admin experience. |
| Supabase API | `http://127.0.0.1:54321` | API URL configured in `.env.local`. |
| Supabase Studio | `http://127.0.0.1:54323` | Inspect local data and run SQL. |
| PostgreSQL | Port `54322` | Local database connection. |
| Mailpit | `http://127.0.0.1:54324` | Inspect captured local email. |

### Supabase Auth email settings

The local Auth URL settings are in `supabase/config.jsonc`. The current `site_url` is `http://127.0.0.1:3000`, and `additional_redirect_urls` contains `https://127.0.0.1:3000`. Supabase checks authentication return URLs against this configuration. If the app uses another origin, such as `http://localhost:3000`, or a confirmation callback path, add the exact URL to the local redirect allow-list. Hosted Supabase projects have separate Site URL and Redirect URLs settings under Authentication in the Dashboard.

Local email confirmation is currently disabled with `auth.email.enable_confirmations: false`, so sign-up can create a session immediately. To enable it for local testing, set the value to `true` and restart the local Supabase stack. Local confirmation emails are captured by the email testing service at `http://127.0.0.1:54324` rather than sent to a real inbox. The app currently assumes immediate sign-in after sign-up, so a confirmation-pending screen and email callback handler are needed before enabling this setting for the app flow.

The first Supabase startup may download Docker images. Stop the local services with `npx supabase stop`.

## Reviewer walkthrough

1. Open `/sign-up` and create an account with a new email. New accounts receive the `student` role and land on `/dashboard`.
2. Book a consultation with a future date and time. Reschedule it, mark it complete and incomplete, then cancel it. Cancelled consultations remain in the list.
3. In Supabase Studio, open SQL Editor and promote the test account. Replace the example email with the address used at sign-up.

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (
     select id
     from auth.users
     where email = 'reviewer@example.com'
   );
   ```

4. Sign out and sign back in, then open `/admin`. The admin page lists consultations across students and has no write controls.
5. Sign out.

Local email confirmation is disabled, so a new account can sign in without checking email.

## Implementation decisions

- The `profiles` table stores each user's role. A database trigger creates a student profile at sign-up, and the sign-up request cannot choose a role.
- Auth and consultation mutations use Route Handlers. The application uses a cookie-based, user-scoped Supabase client. The admin Route Handler checks the role, while PostgreSQL row-level security enforces consultation ownership and admin access.
- User requests do not use a service-role key. Service-role keys bypass row-level security.
- Cancelling a consultation sets its status to `cancelled` and keeps the row.
- First name, last name, and reason belong to each consultation, not the account.
- PostgreSQL stores consultation timestamps as UTC instants using `timestamptz`. The browser displays them in the user's local timezone.
- The admin view is read-only and includes consultations in every status.

## Stack and routes

The installed stack includes Next.js 16.5.0 with the App Router, React 19.3.1, TypeScript 5.x, Tailwind CSS 4.3.3, `@supabase/ssr` 0.12.7, and `@supabase/supabase-js` 2.120.0.

| Purpose | Route | Method |
| --- | --- | --- |
| Sign up | `/sign-up`, `/api/auth/sign-up` | Page, `POST` |
| Sign in | `/sign-in`, `/api/auth/sign-in` | Page, `POST` |
| Sign out | `/api/auth/sign-out` | `POST` |
| Student dashboard | `/dashboard` | Page |
| List and book consultations | `/api/consultations` | `GET`, `POST` |
| Reschedule or change completion | `/api/consultations/:id` | `PATCH` |
| Cancel a consultation | `/api/consultations/:id/cancel` | `POST` |
| Admin list | `/admin`, `/api/admin/consultations` | Page, `GET` |

## Database

Supabase applies migration files in filename order.

1. [`20261205000100_create_profiles.sql`](supabase/migrations/20261205000100_create_profiles.sql) creates `profiles`.
2. [`20261205000200_create_consultations.sql`](supabase/migrations/20261205000200_create_consultations.sql) creates `consultations` and its ownership policies and validation triggers.
3. [`20261205000300_admin_consultation_view.sql`](supabase/migrations/20261205000300_admin_consultation_view.sql) adds the admin select policy and `consultation_admin_rows` view.

### `profiles`

| Column | Type | Rules |
| --- | --- | --- |
| `id` | `uuid` | Primary key referencing `auth.users(id)` with cascading delete. |
| `role` | `text` | Not null, defaults to `student`, constrained to `student` or `admin`. |
| `created_at` | `timestamptz` | Not null, defaults to `now()`. |

Authenticated users can read their own profile. The client cannot insert, update, or delete profiles.

### `consultations`

| Column | Type | Rules |
| --- | --- | --- |
| `id` | `uuid` | Primary key, defaults to `gen_random_uuid()`. |
| `student_id` | `uuid` | Not null, references `auth.users(id)` with cascading delete. |
| `first_name` | `text` | Not null, trimmed length from 1 to 80 characters, with no control characters. |
| `last_name` | `text` | Not null, trimmed length from 1 to 80 characters, with no control characters. |
| `reason` | `text` | Not null, trimmed length from 1 to 1000 characters, with no control characters. |
| `starts_at` | `timestamptz` | Not null. Must be earlier than `ends_at` and in the future when inserted or rescheduled. |
| `ends_at` | `timestamptz` | Not null and later than `starts_at`. |
| `status` | `text` | Not null, defaults to `scheduled`, constrained to `scheduled`, `completed`, or `cancelled`. |
| `created_at` | `timestamptz` | Not null, defaults to `now()`. |
| `updated_at` | `timestamptz` | Not null, defaults to `now()` and refreshed on update. |

Students can select, insert, and update their own rows. Admins can select all rows. Authenticated users cannot delete consultation rows.

### `consultation_admin_rows`

This read-only view exposes `id`, `student_email`, `first_name`, `last_name`, `reason`, `starts_at`, `ends_at`, and `status`. It joins the consultation owner to `auth.users` for the email and is restricted to admin users.

To reapply migrations to a disposable local database, run:

```sh
npx supabase db reset
```

This command deletes local database data before applying the migrations again.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
```
