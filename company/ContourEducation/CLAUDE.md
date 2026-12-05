# Claude Code Instructions

Before modifying this project, read and follow the instructions in the root-level `AGENTS.md`.

`AGENTS.md` is the single source of truth for the project's Next.js agent rules and upgrade reminders. Do not duplicate or override those rules here unless project-specific Claude instructions are added later.

## Project Context

- This is a Next.js 16 App Router application written in TypeScript.
- The project uses Tailwind CSS and Supabase for authentication and data services.
- Use Node.js 22.13 or newer.
- Read the relevant requirements in `docs/PRD/` before implementing product behavior.

## Project Structure

- `app/` contains routes, pages, layouts, API route handlers, and app-level UI.
- `lib/auth/` contains authentication-related helpers.
- `lib/supabase/` contains browser and server Supabase clients.
- `supabase/migrations/` contains database migrations.
- `docs/` contains product requirements and project documentation.

## Development Rules

- Inspect nearby code and reuse existing patterns before introducing new abstractions.
- Keep changes focused on the requested behavior and avoid unrelated refactors.
- Use TypeScript and preserve the existing App Router conventions.
- Do not commit `.env`, `.env.local`, secret keys, or service-role keys.
- Keep secret and service-role Supabase keys on the server; use publishable keys in client code only with appropriate RLS policies.
- For database changes, update the appropriate Supabase migration instead of editing generated or local runtime state.

## Verification

Run the checks relevant to the change before finishing:

```sh
npm run lint
npm run typecheck
npm run build
```

For changes involving Supabase, ensure the local Supabase stack is running and verify the affected migration, query, authentication flow, or API route.

Report any verification command that could not be completed and explain why.
