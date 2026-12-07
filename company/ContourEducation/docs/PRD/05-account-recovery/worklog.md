# Account recovery execution worklog

## 2026-12-07

### Step 1 — account recovery routes and pages

- Added the forgot-password, reset-password, and resend-confirmation pages.
- Added POST /api/auth/forgot-password, POST /api/auth/reset-password, and POST /api/auth/resend-confirmation.
- Added GET /auth/confirm for Supabase Auth code and token-hash callbacks.
- Added recovery-session detection, shared email/password validation, cooldown handling, and recovery form feedback.
- Updated sign-in and sign-up links and the sign-up confirmation-pending response.
- Evidence: npm run lint, npm run typecheck, npm run build, and git diff --check pass.
- Route smoke checks returned 200 for the request pages, 307 from /reset-password without a recovery session, 401 for a reset submission without a recovery session, 400 for malformed email input, 200 for unknown-email enumeration-safe responses, 429 for an immediate repeated reset request, and 303 for an invalid confirmation link.
- Full email-link and password-change verification remains pending until the local redirect allow-list is updated and the app is tested through the local mail capture.
