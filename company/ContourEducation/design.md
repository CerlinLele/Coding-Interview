# Contour LMS Design System

## 1. Product Direction

Contour LMS is a focused consultation workspace for students and administrators.
The interface should feel calm, trustworthy, and efficient.

Use the following reference blend:

- Linear: restrained SaaS visual language and information hierarchy
- shadcn/ui: practical component composition and Tailwind-friendly patterns
- Radix UI: keyboard behavior, focus management, and accessible states
- GOV.UK Design System: clear forms, validation, and error messages

This is an operational product, not a marketing website. Prioritize scanning,
completion of tasks, and clear system feedback over decoration.

## 2. Visual Principles

- Keep pages quiet, structured, and content-first.
- Use one clear primary action per view.
- Prefer visible hierarchy over large decorative sections.
- Use cards only for individual records, forms, and dialogs.
- Do not place cards inside cards.
- Keep border radius at 8px or less.
- Avoid gradients, decorative blobs, excessive shadows, and oversized hero text.
- Use icons only when they improve recognition or reduce label length.
- Every interactive control must have visible hover, focus, disabled, and loading states.

## 3. Color Tokens

Use CSS variables or Tailwind theme tokens instead of hard-coding colors across
components.

| Token | Value | Use |
| --- | --- | --- |
| `--color-page` | `#f8fafc` | Page background |
| `--color-surface` | `#ffffff` | Forms, records, dialogs |
| `--color-text` | `#0f172a` | Main text and headings |
| `--color-text-muted` | `#475569` | Supporting text |
| `--color-text-subtle` | `#64748b` | Metadata and hints |
| `--color-border` | `#cbd5e1` | Inputs, dividers, table borders |
| `--color-primary` | `#0f172a` | Main actions |
| `--color-primary-hover` | `#334155` | Main action hover |
| `--color-link` | `#2563eb` | Links and informational emphasis |
| `--color-success` | `#15803d` | Completed and successful states |
| `--color-warning` | `#b45309` | Warnings and upcoming attention |
| `--color-danger` | `#b91c1c` | Errors and destructive actions |
| `--color-danger-surface` | `#fef2f2` | Error message background |

Do not use color as the only way to communicate status. Pair status colors with
text, icons, or labels.

## 4. Typography

Use the system sans-serif stack already provided by Tailwind.

| Role | Size | Weight | Line height |
| --- | --- | --- | --- |
| Page heading | `30px` | `600` | `1.2` |
| Section heading | `20px` | `600` | `1.3` |
| Card or field heading | `16px` | `600` | `1.4` |
| Body | `16px` | `400` | `1.5` |
| Supporting text | `14px` | `400` | `1.5` |
| Label | `14px` | `500` | `1.4` |
| Metadata | `12px` | `500` | `1.4` |

Use sentence case for headings, labels, buttons, and messages. Avoid all-caps
except for short eyebrow labels.

## 5. Layout

- Page background: `--color-page`
- Content surface: `--color-surface`
- Maximum content width: `1024px`
- Narrow form width: `448px`
- Desktop page padding: `48px 24px`
- Mobile page padding: `32px 16px`
- Main content gap: `40px`
- Section gap: `24px`
- Form field gap: `20px`
- Small inline gap: `8px`

Use a centered content column for student workflows. Use a wider content area
for the admin consultation list.

Responsive behavior:

- At widths below `640px`, stack actions vertically when they no longer fit.
- Keep buttons and inputs at least `44px` high.
- Tables may scroll horizontally on small screens; do not shrink text until it
  becomes unreadable.
- Never allow headings, buttons, or status labels to overflow their containers.

## 6. Component Rules

### Buttons

Primary action:

- Dark slate background
- White text
- Medium weight
- `8px` radius
- Minimum height `44px`

Secondary action:

- White background
- Slate border
- Dark slate text

Destructive action:

- Use danger color only for the action that deletes or cancels data.
- Require confirmation before destructive operations.

Buttons must show:

- Default
- Hover
- Keyboard focus
- Disabled
- Loading

Use text labels for important actions. Use icon-only buttons only for familiar
actions such as close, back, or menu, and provide an accessible label and
tooltip.

### Forms

- Every input has a visible label.
- Keep labels above fields.
- Use helper text for format or timing requirements.
- Show validation errors next to the relevant field.
- Show form-level errors at the top of the form.
- Preserve entered values after validation errors.
- Disable submit while a request is in progress.
- Use native input types where possible, including `email`, `date`, and `time`.

Consultation form fields:

1. First name
2. Last name
3. Reason for consultation
4. Consultation date
5. Consultation time

### Cards and Records

Use a card for a single consultation record or a focused form.

- White surface
- `1px` border
- Subtle shadow only when elevation is needed
- `8px` radius
- Consistent internal padding

Each consultation record should expose its date, time, reason, completion
status, and available actions without requiring a second click.

### Status Badges

Use short text labels:

- `Upcoming`
- `Completed`
- `Incomplete`
- `Cancelled`

Badges should be compact, readable, and not rely on color alone.

### Tables

Use tables for the admin view when comparing many consultations.

- Keep the header visible and clearly separated.
- Align dates and status values consistently.
- Use a minimum row height of `52px`.
- Provide an empty state when there are no records.
- On mobile, allow horizontal scrolling or switch to stacked records.

### Dialogs and Confirmations

Use a dialog for:

- Rescheduling
- Cancelling
- Confirming destructive changes

Dialogs must include a clear title, concise explanation, explicit primary
action, and a visible close or cancel action.

## 7. Page Patterns

### Home

The home page is a direct product entry point:

- Product name in the header
- One-sentence purpose
- Primary sign-up action
- Secondary sign-in action
- No marketing feature grid or oversized hero illustration

### Sign In and Sign Up

- Narrow centered form
- Clear page title
- Short supporting explanation
- Email and password fields
- One primary submit button
- Link to the alternate authentication page
- Inline and form-level error states

### Student Dashboard

- Page title and signed-in email
- Sign-out action
- Primary `Book consultation` action
- Upcoming and past consultations
- Empty state when no consultations exist
- Actions for reschedule, cancel, and completion status

### Admin View

- Page title and signed-in email
- Sign-out action
- Read-only consultation table
- Student identity, reason, date, time, and status
- Clear empty and loading states

### Error and Loading States

Every data-dependent page needs:

- Loading state
- Empty state
- Error state
- Retry or recovery action where appropriate

Use plain, actionable copy. Explain what happened and what the user can do
next.

## 8. Interaction and Accessibility

- All functionality must be available with keyboard navigation.
- Focus indicators must be visible against both page and surface backgrounds.
- Never remove the browser focus outline without replacing it.
- Form errors must be associated with their fields.
- Dialogs must trap focus and return focus to the triggering control.
- Use semantic headings in order.
- Use buttons for actions and links for navigation.
- Maintain sufficient contrast for text, borders, and focus indicators.
- Do not use hover as the only way to reveal important information.

## 9. Motion

Motion should communicate state changes, not decorate the interface.

- Use short transitions around `150ms`.
- Prefer opacity and small color changes.
- Avoid large movement, bouncing, and continuous animation.
- Respect `prefers-reduced-motion`.

## 10. Implementation Conventions

- Use Tailwind classes and shared CSS variables.
- Keep repeated UI patterns in reusable components.
- Keep route-specific layout decisions in the route component.
- Do not introduce a component library solely for one component.
- Use existing project conventions before adding abstractions.
- Keep server and client responsibilities explicit in the App Router.
- Keep authentication and permission feedback clear and consistent with the
  visual states above.

## 11. Content Style

Use concise, direct, human language.

Preferred:

- `Book consultation`
- `Reschedule consultation`
- `Cancel consultation`
- `No consultations yet`
- `We could not load your consultations. Try again.`

Avoid:

- Vague errors such as `Something went wrong` when more detail is available
- Marketing language inside operational screens
- Jargon that students may not understand
- Long explanatory paragraphs inside forms or dialogs

## 12. Definition of Done for UI

A new screen or component is ready when:

- The primary user task is obvious.
- The layout works at desktop and mobile widths.
- Default, hover, focus, disabled, loading, empty, success, and error states
  are considered where relevant.
- Text fits within its container.
- Keyboard navigation works.
- Labels and status are understandable without relying on color.
- The implementation matches the tokens and patterns in this document.
