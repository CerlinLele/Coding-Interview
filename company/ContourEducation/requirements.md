# Software Engineer Technical Assessment

Hi Yilin,

Congratulations! We are excited to progress you to the next stage of the hiring process for the **Software Engineer** role here at Contour. This email contains important information, so please read through it in detail.

## Technical Assessment

This is a **pre-interview stage** and asks you to showcase your technical capability through an **assessment task**. Full details are included below.

Please note that only submissions that achieve the standard we are looking for will be invited to interview. In recognition of your contribution, unsuccessful applicants will receive a small digital gift from us.

The **deadline** to complete the assignment is within **48 hours** of this email being sent. Submit your work using the link below:

[Upload your submission](https://ats.rippling.com/document-upload/193e233c-ef8c-4188-ac68-e0351011d933/420394a6cb8a379d446654a78c1e69d95427d32646bb0a9fee7bd04e41383256)

## Assessment

This is a full-stack task designed to assess your technical skills and ability to implement a functional lite LMS.

### Required Stack

- **Next.js** v15 or v16
  - App Router
- **TypeScript**
- **Supabase**
  - `supabase-js`
  - `supabase-ssr`
  - PostgreSQL

You can iterate on the following starter template to save time setting up Supabase and authentication. It provides the required stack along with some additional features:

[Next.js Supabase example](https://github.com/vercel/next.js/tree/canary/examples/with-supabase)

```bash
npx create-next-app --example with-supabase with-supabase-app
```

Useful links for setting up Supabase locally:

- [Supabase CLI documentation](https://supabase.com/docs/reference/cli/introduction)
- [Supabase local development guide](https://supabase.com/docs/guides/local-development)

Beyond these requirements, you may introduce any additional packages that support your implementation.

## Primary Deliverables

Build a **mini-LMS application** with the following features:

### Authentication

- Login
- Logout
- Sign up

### Student Dashboard

The dashboard should list the student's consultations and provide the following functionality:

- Mark individual consultations as complete or incomplete.
- Book a new consultation using a form that captures:
  - First name
  - Last name
  - Reason for consultation
  - Date and time for consultation
- Manage the student's own consultations:
  - Reschedule
  - Cancel

### Admin View

A user with an **Admin** role should be able to see a list of all consultations across the entire system.

Read-only access is sufficient for the Admin view. We want to see how you define and implement roles.

### README

Include a `README` with:

- Special setup instructions
- Justifications and assumptions
- A summary of the overall implementation
- Database migrations and schema

## Important Considerations

When implementing this task, you will need to make several critical design decisions. You have complete freedom to approach the task as you see fit while adhering to best practices.

We ask that you prefer **APIs over Server Actions**. Any actions introduced by the suggested template are completely fine.

AI usage is completely fine, as long as you understand what the code is doing and can assess whether the choices made are appropriate.

The implementation details are intentionally non-exhaustive. Make reasonable assumptions about any unspecified details.

UI design is not a major deciding factor. To save time on styling, we highly encourage you to use a component library such as shadcn/ui, MUI, Mantine, or Tailwind UI. We are evaluating how you implement the functionality, not your ability to write custom CSS.

RBAC can be implemented in any way you prefer. You are not required to use RLS, but if you choose another method, please justify it.

Our assessment will primarily focus on:

- How you implement the task
- How scalable your approach is
- Whether you use industry-standard best practices within the given constraints
- How well you secure the application
- Whether your choices are consistent

We do not expect a perfect implementation. If, given more time, you would have done something differently or better, you may mention that during the interview.

## Contact

If you have any questions, please email us at [hr@contoureducation.com.au](mailto:hr@contoureducation.com.au).

Thank you,

Paul Smith  
People and Culture Team at Contour  
[contour.com.au](http://contour.com.au) | 1800 888 300 | [hello@contoureducation.com.au](mailto:hello@contoureducation.com.au)
