# 05 Account recovery

**Status** — Planned  
**Requirement** — Product extension beyond the [assessment brief](../requirements.md). The brief requires sign-up, sign-in, and sign-out, and leaves email confirmation off so a reviewer can sign in immediately. This module adds the recovery flows a deployed app needs once confirmation and forgotten passwords matter.  
**Depends on** — [01 Authentication and roles](../01-authentication/README.md)

[Back to PRD index](../README.md)

## Goal

A visitor who forgot their password can request a reset link, set a new password, and sign in with it. A visitor whose email is not yet confirmed can ask for a new confirmation email, and a signed-in user can ask for one again for their own address. Confirming the email marks the account confirmed and lets them sign in.

## Why

Module 01 deliberately keeps `auth.email.enable_confirmations` false so the assessment can be reviewed without reading mail. That choice leaves two gaps. A user who forgets their password has no way back in, and turning confirmation on later would strand anyone whose first email never arrived. This module closes both gaps without changing how roles are assigned.

## Scope

- Email and password stay the only credentials. Recovery uses Supabase Auth and the cookie-based server client in `lib/supabase/server.ts`. Pages do not call Supabase Auth directly, and this module adds no Server Actions.
- Routes:
  - `GET /forgot-password` and `POST /api/auth/forgot-password` with `email`. Sends a password-reset email.
  - `GET /reset-password` and `POST /api/auth/reset-password` with `password`. Sets a new password for the recovery session.
  - `GET /auth/confirm` exchanges the email link for a session, then redirects.
  - `POST /api/auth/resend-confirmation` with `email`. Sends another signup confirmation email. A signed-in user may call it without a body, and the handler uses the session email.
- `/sign-in` links to `/forgot-password`. `/sign-up` tells the visitor to check their email when confirmation is required, and links to the resend form.
- Password rules match module 01. A new password must be at least 8 characters. Email must be a non-empty address Supabase Auth accepts. Invalid input returns HTTP 400 with a field error and sends nothing.
- Forgot-password and resend responses do not reveal whether the email belongs to an account. Both the known and unknown cases return the same HTTP 200 and the same message. The reset email is sent only when the account exists. The confirmation email is sent only when the account exists and is not yet confirmed.
- The reset email links to `/auth/confirm`. That route exchanges the token, establishes the recovery session, and redirects to `/reset-password`. A visitor who opens `/reset-password` without a recovery session is redirected to `/forgot-password`.
- A successful reset updates the password, ends the recovery session, and redirects to `/sign-in`. Other sessions for that user are revoked, so a stolen older session cannot stay signed in. The old password stops working. Signing in with the new password lands on `/dashboard` for a student and `/admin` for an admin, unchanged from module 01.
- The confirmation email links to `/auth/confirm`, which exchanges the token and redirects to `/dashboard` for a student and `/admin` for an admin. A link that is expired, already used, or malformed redirects to `/sign-in` with an error the page can show, and it creates no session.
- Resend is limited to one confirmation email per address per 60 seconds. A repeat inside that window returns HTTP 429 and sends nothing. The same window applies to password-reset emails for one address.
- Local email is not delivered to a real inbox. It is captured at `http://127.0.0.1:54324`, the same local mail inbox module 01 documents. The reset and confirmation links must use an origin in the Supabase redirect allow-list. The local Site URL stays `http://127.0.0.1:3000`. Hosted projects set their own Site URL and Redirect URLs.
- Email confirmation stays off by default, matching module 01, so the assessment flow does not change. The resend route and the confirmation callback still work when `auth.email.enable_confirmations` is turned on. Enabling it is a configuration change recorded in [04 Setup and submission README](../04-setup-readme/README.md), not a code change.
- Recovery never changes `profiles.role`. Reset and confirmation go through Supabase Auth only.

## Out of scope

- Sign-up, sign-in, sign-out, and role enforcement. [01 Authentication and roles](../01-authentication/README.md) owns those, including the decision to leave confirmation off.
- Changing the email address on an account, magic-link sign-in, OAuth, and multi-factor authentication.
- A signed-in user changing their password from the dashboard. This module only covers the forgotten-password path.
- Custom email HTML. The default Supabase Auth templates are enough. The links must point at this app.
- Admin promotion and the consultation features in modules 02 and 03.

## Acceptance criteria

- [ ] **05-AC-01** Given an existing account, when the visitor submits that email on `/forgot-password`, then the response is HTTP 200 with a message that does not say whether the account exists, and the local mail inbox contains one reset email. Given an email with no account, when they submit it, then the response is the same HTTP 200 and the same message, and no email is sent. Evidence — pending. Submit both addresses and compare the response body and the inbox at `http://127.0.0.1:54324`.
- [ ] **05-AC-02** Given a reset email, when the visitor opens its link, then they land on `/reset-password` with a recovery session. When they submit a new password of at least 8 characters, then the response redirects to `/sign-in`, the old password returns HTTP 401, and the new password signs them in to `/dashboard` or `/admin` according to `profiles.role`. Evidence — pending. Reset a student and an admin, then try both passwords.
- [ ] **05-AC-03** Given a reset submission whose password is shorter than 8 characters, when they submit, then the response is HTTP 400 and the password is unchanged. Given no recovery session, when a visitor opens `/reset-password` or calls `POST /api/auth/reset-password`, then they are redirected to `/forgot-password` or receive HTTP 401, and no password changes. Evidence — pending. Call the route with a short password and with an empty cookie jar.
- [ ] **05-AC-04** Given an account that has not confirmed its email, when the visitor submits that email to `POST /api/auth/resend-confirmation`, then the response is HTTP 200 and one confirmation email arrives. Given an unknown email or an already confirmed account, when they submit it, then the response is the same HTTP 200 and no confirmation email is sent. Evidence — pending. Compare the three cases in the local mail inbox.
- [ ] **05-AC-05** Given a confirmation email, when the visitor opens its link, then the account is confirmed and they land on `/dashboard` or `/admin` according to `profiles.role`. Given a link that is expired or already used, when they open it, then they land on `/sign-in` with an error and no session. Evidence — pending. Open a fresh link, then open the same link again.
- [ ] **05-AC-06** Given a confirmation email just sent to an address, when the same address requests another within 60 seconds, then the response is HTTP 429 and no second email is sent. The same holds for a second password-reset request. Evidence — pending. Repeat each request inside the window and check the inbox count.
- [ ] **05-AC-07** Given a successful reset or confirmation, when the account is read back, then `profiles.role` is unchanged. Evidence — pending. Record the role before and after each flow.

## Open questions and decisions

| Question | Decision or assumption | Status |
| --- | --- | --- |
| Should the response admit that an email is registered? | No. Forgot-password and resend return the same success response either way, so the routes cannot be used to enumerate accounts. | Decided |
| Where does the email link land? | `/auth/confirm` exchanges the Supabase token, then redirects to `/reset-password` for recovery and to the role home page for confirmation. The app never trusts a token passed as a query parameter to the reset page itself. | Decided |
| Does reset keep the user signed in? | No. After the password changes, the recovery session ends and every other session is revoked. The visitor signs in again with the new password. | Decided |
| Does this module turn email confirmation on? | No. Confirmation stays off so module 01's review flow is unchanged. The routes and callback are built so turning it on is a config change only. | Decided |
| What limits repeat sends? | One email per address per 60 seconds, enforced for both reset and confirmation. A repeat returns HTTP 429. | Decided |
| Which inbox is used locally? | The local Supabase mail capture at `http://127.0.0.1:54324`. No SMTP provider is added. | Decided |

## To-do

- [ ] **1.** Add `/forgot-password`, `/reset-password`, and the resend form, plus `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/resend-confirmation`, and `GET /auth/confirm`.
- [ ] **2.** Allow the confirm redirect URL in the local Supabase config, and document the local mail inbox and the confirmation flag in [04 Setup and submission README](../04-setup-readme/README.md).
- [ ] **3.** Verify 05-AC-01 through 05-AC-07 and record the evidence here and in the PRD index.
