# 06 Auth form feedback

**Status** — Done
**Requirement** — [Assessment brief](../requirements.md), Authentication
**Depends on** — [01 Authentication and roles](../01-authentication/README.md)

[Back to PRD index](../README.md)

## Goal

A visitor filling in `/sign-up` or `/sign-in` can reveal the password while typing, can see the password rule before submitting, and can tell which field a rejection belongs to. After any failed submission, including one that never reaches the server, the form is usable again.

## Why

[01 Authentication and roles](../01-authentication/README.md) already rejects a short password and a malformed email with a field error, and `app/auth-form.tsx` renders that error under the matching input. Three gaps remain. The password stays masked with no way to check it. The length rule appears only as the browser's `minLength` tooltip after a blocked submit, so the visitor learns the rule by failing. And the submit handler disables the button before `fetch` with nothing to restore it when `fetch` throws, so a network failure leaves the form stuck on "Please wait...".

## Scope

- Both `/sign-up` and `/sign-in` use the shared client form in `app/auth-form.tsx`. This module changes that form only. It adds no route, no migration, and no Server Action. Validation stays in `lib/auth/credentials.ts` and the Route Handlers from PRD 01.
- The form sets `noValidate`. The browser then no longer blocks submit with its tooltip, and the field error from the handler is what the visitor sees. `minLength={8}` and `required` stay on the inputs as hints, but they do not stop the request.
- The password input keeps `type="password"` by default. A control beside it toggles the type between `password` and `text`. The control's accessible name is "Show password" while the value is hidden and "Hide password" while it is visible. Switching it does not submit the form, does not clear the field, and does not move focus off the control.
- On `/sign-up`, a hint with `id="password-hint"` is visible before the first submit and states that the password must be at least 8 characters. It stays visible after a successful or failed submit. `/sign-in` does not show this hint, because an existing password is not being created against that rule. The server rule is unchanged: fewer than 8 characters is HTTP 400 with the password field error "Password must be at least 8 characters."
- Each field error is tied to its input. The email error carries `id="email-error"` and the password error carries `id="password-error"`. The matching input sets `aria-invalid="true"` and `aria-describedby` to that id while its error is showing, and drops both when the error clears. On `/sign-up` the password input's `aria-describedby` always includes `password-hint`, and adds `password-error` after the hint id while that error is showing.
- A form-level error, including "Invalid email or password.", keeps `role="alert"`. A field error also carries `role="alert"`, so a rejection announced after submit is read out rather than only painted.
- The submit button is disabled only while a request is in flight, and its label reads "Please wait..." in that state. On a thrown `fetch`, a response that is not JSON, or any HTTP error response, the handler re-enables the button and leaves the typed email and password in place, including when the failure happens after the button was already disabled. A successful response keeps the button disabled until the redirect, so a second click cannot send another request. The visitor can edit and submit again without reloading.
- When the failure is a thrown `fetch` or a response body that cannot be parsed, the form shows a form-level error reading "Something went wrong. Check your connection and try again." No other copy changes. Existing field messages from PRD 01 stay as they are.

## Out of scope

- Password reset, confirm-password, strength meters, and any rule beyond the 8 character minimum. [01 Authentication and roles](../01-authentication/README.md) owns the credential rules, and [05 Account recovery](../05-account-recovery/README.md) owns the forgot-password and confirmation flows.
- Where a rejected sign-in says which of email or password was wrong. PRD 01 keeps that as one form-level error so the response does not reveal which field failed.
- The forgot-password, reset-password, and confirmation forms. [05 Account recovery](../05-account-recovery/README.md) owns those pages, and this module does not change them.
- Remembering the revealed state across page loads, or changing the sign-out control.
- Styling beyond the existing form. The toggle and hint reuse the current Tailwind classes.

## Acceptance criteria

- [x] **06-AC-01** Given `/sign-up` or `/sign-in` with a typed password, when the visitor activates the visibility control, then the field shows the typed characters and the control reads "Hide password". Activating it again masks the field and the control reads "Show password". Evidence — Playwright verified both input types and button names on both pages. The typed value and keyboard focus stayed in place, and neither toggle sent a request.
- [x] **06-AC-02** Given a signed-out visitor on `/sign-up` who has not submitted, when the page renders, then the text "at least 8 characters" is visible with the password field. The same visitor on `/sign-in` does not see it. Evidence — Playwright verified that the sign-up hint was visible on initial render and stayed visible during submit, after rejection, and until redirect after success. The sign-in page had no hint.
- [x] **06-AC-03** Given a sign-up submission whose password is shorter than 8 characters, when the handler responds HTTP 400, then the message "Password must be at least 8 characters." is shown, the password input has `aria-invalid="true"`, and its `aria-describedby` lists `password-hint` and then `password-error`. The email input has neither. Evidence — The local sign-up handler returned HTTP 400 for a five-character password. Playwright verified the linked password alert, the ID order, and the absence of error attributes on the email input.
- [x] **06-AC-04** Given a submission that fails with a malformed email, when the error renders, then the email input references `email-error` and the password input does not. Given the visitor then edits and submits a valid value, when the request succeeds, then both error associations are gone. Evidence — The local sign-up handler returned HTTP 400 for a malformed email, and Playwright verified the email alert and its input association. On a corrected submission, a mocked HTTP 201 response exercised the success path. Both error associations cleared, the sign-up hint stayed linked, and the button stayed disabled through redirect.
- [x] **06-AC-05** Given the form mid-submit, when `fetch` rejects or the response body is not JSON, then the button is enabled again, the typed values remain, and the form shows "Something went wrong. Check your connection and try again." Evidence — Playwright aborted a pending request and returned an HTML HTTP 502 response on each page. Both showed the connection alert, retained the typed values, and allowed retry. A JSON HTTP 401 also restored the submit button and preserved the form-level error.

## Open questions and decisions

| Question | Decision or assumption | Status |
| --- | --- | --- |
| Does the visibility toggle persist across visits? | No. It resets to hidden on each load, so a shared screen does not reveal a password left from an earlier session. | Decided |
| Where does the length hint appear? | Only on `/sign-up`. Sign-in validates length too, but telling a returning visitor to invent a new password would be misleading. | Decided |
| Does the browser keep blocking a short password? | No. The form sets `noValidate`, so a short password reaches the handler and the field error can be tied to the input. The hint carries the rule before submit. `minLength` stays on the input but does not block. | Decided |
| Should a field error use `aria-invalid` or only visible text? | Both. The visible text is what sighted visitors read, and `aria-invalid` plus `aria-describedby` is what associates it with the input for assistive technology. | Decided |
| What recovers the button after a network failure? | The same submit handler, on its failure path, not a second button or a timer. It covers a thrown `fetch` and a non-JSON body. A success stays disabled until the redirect. | Decided |

## To-do

- [x] **1.** Add the visibility toggle, the sign-up password hint, and `noValidate` to `app/auth-form.tsx`.
- [x] **2.** Add the error ids, `aria-invalid`, `aria-describedby`, and `role="alert"` on field errors.
- [x] **3.** Re-enable the button on every failure path, including a thrown `fetch`, and map that failure or an unparseable body to the connection message. Keep the button disabled after a successful response.
- [x] **4.** Verify 06-AC-01 through 06-AC-05 and record the evidence here and in the PRD index.
