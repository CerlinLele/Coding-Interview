# Contour LMS

Contour LMS is a mini LMS for student consultation bookings. The bootstrap provides a Next.js 16 App Router application, TypeScript, Tailwind CSS, and Supabase client setup. The assessment brief and bootstrap log describe the feature scope and the initial setup work. [Assessment brief](docs/PRD/requirements.md) · [Bootstrap log](docs/bootstrap-log.md)

## Local setup

Install Node.js 22.13 or newer, npm, and Docker Desktop or another running Docker engine with Linux containers. Run these commands in the directory that contains this README.

```sh
npm ci
npx supabase start
npx supabase status
```

Copy the environment template:

Windows (PowerShell):

```powershell
Copy-Item .env.example .env.local
```

macOS / Linux:

```sh
cp .env.example .env.local
```

In `.env.local`, use the API URL and publishable key reported by `npx supabase status`. The example already contains the default local URL `http://127.0.0.1:54321`. Use the publishable key for the `NEXT_PUBLIC_` variable. Keep secret and service-role keys server-side. Then start Next.js.

```sh
npm run dev
```

Open `http://localhost:3000`. Supabase Studio is available at `http://127.0.0.1:54323`, and PostgreSQL listens on port `54322`. The first Supabase startup downloads the Docker images. When finished, run `npx supabase stop` to stop the local stack and retain its data.

## Create a local admin account

Sign up at `http://localhost:3000/sign-up` first. New accounts receive the `student` role. To promote your account in the local database, open Supabase Studio at `http://127.0.0.1:54323`, choose SQL Editor, and run this query with the email address used during sign-up:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id
  from auth.users
  where email = 'you@example.com'
);
```

Sign out and sign back in, then open `http://localhost:3000/admin`. The sign-up form does not grant admin access. Promote accounts through the local database's SQL Editor.

The default local Supabase addresses reported by `npx supabase status` are:

| Service | Address | Purpose |
| --- | --- | --- |
| Studio | `http://127.0.0.1:54323` | Manage tables, data, users, and SQL queries in a browser. |
| Mailpit | `http://127.0.0.1:54324` | View captured test emails, such as signup and password reset messages. |
| MCP | `http://127.0.0.1:54321/mcp` | Connect MCP-compatible tools to the local Supabase project. |
| Project URL | `http://127.0.0.1:54321` | Base URL used to configure the Supabase client. |
| REST API | `http://127.0.0.1:54321/rest/v1` | Access database resources over HTTP. |
| GraphQL API | `http://127.0.0.1:54321/graphql/v1` | Query database resources with GraphQL. |
| PostgreSQL | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` | Connect directly with a PostgreSQL client or backend application. |

Use the publishable key in client applications with appropriate database permissions and row-level security (RLS) policies. Secret and service-role keys bypass RLS and must remain in trusted server-side environments.

Local services may bind to `0.0.0.0` and be accessible to other devices on the network. The local default credentials and keys are for development only.

To stop the local Supabase database and related services later, run:

```sh
npx supabase stop
```

## Project structure

- `app/` contains the App Router and the bootstrap home page.
- `lib/supabase/` contains browser and server clients that share environment configuration. The server client uses the Next.js cookie store and supports cookie writes from Route Handlers. Auth session refresh for pages will be added with authentication.
- `supabase/config.jsonc` defines the local Supabase stack. Application schema and migrations will be added with the first database-backed feature.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
```
