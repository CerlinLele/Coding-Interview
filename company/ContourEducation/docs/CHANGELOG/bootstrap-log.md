# Bootstrap log

## 2026-12-04

The project directory initially contained the assessment brief and PRD documents. The bootstrap added the application scaffold and local Supabase setup in this directory of the existing Git repository. [Assessment brief](PRD/requirements.md)

### Executed steps

| Step | Command or edit | Result |
| --- | --- | --- |
| Inspect the workspace | `git status --short --branch`, `git ls-files -- .`, `node --version`, `npm --version`, `docker version` | Confirmed the working directory, existing docs, Node.js 22.16.0, and npm 11.14.1. The Docker CLI was installed and the engine was offline. |
| Start Docker | `docker desktop start --timeout 90` | Started Docker Desktop and verified that its Linux engine answered `docker info`. |
| Generate the scaffold | `npx --yes create-next-app@16.5.0 <temporary-directory> --ts --tailwind --eslint --app --empty --use-npm --skip-install --disable-git --no-agent-feedback --yes` | Generated the empty App Router template in a temporary directory because the project directory already contained `docs/`. Copied `app/`, `.gitignore`, `eslint.config.mjs`, `next.config.ts`, `package.json`, and `tsconfig.json` into the project. The copy list initially included a PostCSS config. This version of the template uses a Turbopack loader, so the file was absent and `tsconfig.json` was copied in a follow-up command. |
| Configure the app | Edited `package.json`, `next.config.ts`, `app/layout.tsx`, and `app/page.tsx` | Named the package `contour-lms`, added TypeScript validation, and set up a minimal home page. Kept the generated Tailwind loader and removed the generated opt-in cache settings for the initial app. |
| Add Supabase clients | Added `lib/supabase/` and `.env.example` | Added `@supabase/supabase-js` 2.120.0 and `@supabase/ssr` 0.12.7. Added browser and server factories, with a Next.js cookie adapter for server-side Route Handlers. Kept `.env.local` ignored and added a template with a blank publishable key. |
| Align ESLint with its plugins | Changed ESLint from the generated v10 to v9 | The Next.js configuration includes plugins that peer-depend on ESLint 9. ESLint 9.39.5 passes lint and npm reports it is no longer supported. |
| Install dependencies | `npm install --prefer-offline --no-fund --no-audit --fetch-retries=1` | Installed 378 packages and generated `package-lock.json`. Earlier retries hit stale registry metadata and slow downloads. Refreshed npm metadata, downloaded the Next.js and Windows CLI archives in ranges, verified their SHA-512 integrity against npm metadata, and seeded the local npm cache before retrying. |
| Initialize Supabase | `supabase init` using CLI 3.5.0 | Generated `supabase/config.jsonc`. Set project ID to `contour-lms` and retained PostgreSQL 17. Disabled seeding until a seed file exists and disabled Realtime, Storage, Edge Runtime, and Analytics. |
| Verify the app | `npm run lint`, `npm run typecheck`, `npm run build`, `next start` | All three npm checks passed. A request to the production server on local port `3010` returned HTTP 200 and the `Contour LMS` heading. Stopped the temporary Next.js server after verification. |
| Start PostgreSQL | `npx --no-install supabase db start`, `docker load -i <temporary OCI archive>` | Initial full-stack downloads were interrupted when the Docker engine went offline. Restarted Docker Desktop and started the database separately. Downloaded the official PostgreSQL image `17.12.0.006` in ranges, verified the manifest and blob SHA-256 digests, and loaded it into Docker. The `supabase_db_contour-lms` container reported healthy on host port `54322`. |
| Verify PostgreSQL | `docker exec supabase_db_contour-lms psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres -c "SELECT current_database(), current_setting('server_version'), 1 AS smoke_test;"` | PostgreSQL returned database `postgres`, version `17.12`, and result `1`. A second query confirmed that `auth.users` exists. |
| Check the local HTTP API | `curl.exe http://127.0.0.1:54321/auth/v1/health` | The PostgreSQL container was healthy. The HTTP port was still closed while the GoTrue image was downloading. Full-stack startup and Supabase client connectivity remain unverified. |

### Decisions

- Used the empty Next.js 16.5.0 scaffold and took the Supabase client split from the suggested example. This keeps the starting routes limited to the app home page. [Next.js Supabase example](https://github.com/vercel/next.js/tree/canary/examples/with-supabase)
- Kept Tailwind CSS from the generated scaffold. The bootstrap page needs only a heading, and a component library can be chosen when implementing the feature screens.
- Set the Node.js minimum to 22.13 to match the dependency set used by the scaffold. `package-lock.json` pins the resolved dependency tree for `npm ci`.
- Used a Docker-backed Supabase CLI project so PostgreSQL and the Supabase services use the same local setup. [Supabase local development guide](https://supabase.com/docs/guides/local-development)
