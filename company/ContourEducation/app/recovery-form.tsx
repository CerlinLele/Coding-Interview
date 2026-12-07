"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type RecoveryFormProps = {
  mode: "forgot-password" | "reset-password" | "resend-confirmation";
};

type FormError = {
  field: "email" | "password" | "form";
  message: string;
};

export function RecoveryForm({ mode }: RecoveryFormProps) {
  const router = useRouter();
  const [error, setError] = useState<FormError | null>(null);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isReset = mode === "reset-password";
  const usesEmail = !isReset;
  const title =
    mode === "forgot-password"
      ? "Reset your password"
      : mode === "resend-confirmation"
        ? "Resend confirmation email"
        : "Choose a new password";
  const description =
    mode === "forgot-password"
      ? "Enter your email and we’ll send a password reset link if the account exists."
      : mode === "resend-confirmation"
        ? "Enter your email and we’ll send a new confirmation link when the account needs one."
        : "Use at least 8 characters. This recovery session will end after you save it.";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch(\`/api/auth/\${mode}\`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          usesEmail
            ? { email: formData.get("email") }
            : { password: formData.get("password") },
        ),
      });
      const result = (await response.json().catch(() => null)) as
        | { message?: string; error?: FormError }
        | null;
      if (!response.ok) {
        setError(result?.error ?? { field: "form", message: "Something went wrong." });
        return;
      }
      if (isReset) {
        router.replace("/sign-in?password=updated");
        router.refresh();
        return;
      }
      setMessage(result?.message ?? "Check your email for the next step.");
    } catch {
      setError({
        field: "form",
        message: "Something went wrong. Check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6 py-16">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
          Contour LMS
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        <form className="mt-8 space-y-5" noValidate onSubmit={handleSubmit}>
          {usesEmail ? (
            <div>
              <label className="block text-sm font-medium text-slate-800" htmlFor="email">
                Email
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none ring-blue-500 focus:ring-2"
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-invalid={error?.field === "email" ? "true" : undefined}
              />
              {error?.field === "email" && (
                <p className="mt-1 text-sm text-red-700" role="alert">{error.message}</p>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-slate-800" htmlFor="password">
                New password
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none ring-blue-500 focus:ring-2"
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                aria-invalid={error?.field === "password" ? "true" : undefined}
              />
              {error?.field === "password" && (
                <p className="mt-1 text-sm text-red-700" role="alert">{error.message}</p>
              )}
            </div>
          )}
          {message && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
              {message}
            </p>
          )}
          {error?.field === "form" && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {error.message}
            </p>
          )}
          <button
            className="w-full rounded-lg bg-slate-950 px-4 py-2.5 font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Please wait..." : isReset ? "Save new password" : "Continue"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          <Link className="font-medium text-slate-950 underline underline-offset-4" href="/sign-in">
            Back to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
