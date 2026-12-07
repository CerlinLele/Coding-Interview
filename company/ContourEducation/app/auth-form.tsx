"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type AuthFormProps = {
  mode: "sign-in" | "sign-up";
  notice?: string;
};

type ApiError = {
  field: "email" | "password" | "form";
  message: string;
};

export function AuthForm({ mode, notice }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState<ApiError | null>(null);
  const [formNotice, setFormNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isSignUp = mode === "sign-up";
  const hasEmailError = error?.field === "email";
  const hasPasswordError = error?.field === "password";
  const passwordDescriptionIds: string[] = [];

  if (isSignUp) {
    passwordDescriptionIds.push("password-hint");
  }
  if (hasPasswordError) {
    passwordDescriptionIds.push("password-error");
  }

  const passwordDescription = passwordDescriptionIds.join(" ") || undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFormNotice("");
    setIsSubmitting(true);

    let submissionSucceeded = false;

    try {
      const formData = new FormData(event.currentTarget);
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const result = (await response.json()) as {
        redirectTo?: string;
        confirmationRequired?: boolean;
        message?: string;
        error?: ApiError;
      } | null;

      if (!response.ok || (!result?.redirectTo && !result?.confirmationRequired)) {
        setError(result?.error ?? { field: "form", message: "Something went wrong." });
        return;
      }

      if (result.confirmationRequired) {
        setFormNotice(result.message ?? "Check your email to confirm your account.");
        return;
      }

      if (!result.redirectTo) {
        setError({ field: "form", message: "Something went wrong." });
        return;
      }
      router.replace(result.redirectTo);
      router.refresh();
      submissionSucceeded = true;
    } catch {
      setError({
        field: "form",
        message: "Something went wrong. Check your connection and try again.",
      });
    } finally {
      if (!submissionSucceeded) {
        setIsSubmitting(false);
      }
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6 py-16">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
          Contour LMS
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">
          {isSignUp ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {isSignUp
            ? "Sign up as a student to manage your consultations."
            : "Sign in to continue to your workspace."}
        </p>
        {notice && (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">
            {notice}
          </p>
        )}
        {formNotice && (
          <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
            {formNotice}
          </p>
        )}

        <form className="mt-8 space-y-5" noValidate onSubmit={handleSubmit}>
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
              aria-invalid={hasEmailError ? "true" : undefined}
              aria-describedby={hasEmailError ? "email-error" : undefined}
            />
            {hasEmailError && (
              <p className="mt-1 text-sm text-red-700" id="email-error" role="alert">
                {error.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800" htmlFor="password">
              Password
            </label>
            <div className="mt-2 flex gap-2">
              <input
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none ring-blue-500 focus:ring-2"
                id="password"
                name="password"
                type={isPasswordVisible ? "text" : "password"}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                minLength={8}
                required
                aria-invalid={hasPasswordError ? "true" : undefined}
                aria-describedby={passwordDescription}
              />
              <button
                className="rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="button"
                onClick={() => setIsPasswordVisible((visible) => !visible)}
              >
                {isPasswordVisible ? "Hide password" : "Show password"}
              </button>
            </div>
            {isSignUp && (
              <p className="mt-1 text-sm text-slate-600" id="password-hint">
                Use at least 8 characters.
              </p>
            )}
            {hasPasswordError && (
              <p className="mt-1 text-sm text-red-700" id="password-error" role="alert">
                {error.message}
              </p>
            )}
          </div>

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
            {isSubmitting ? "Please wait..." : isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {isSignUp ? "Already have an account?" : "Need an account?"}{" "}
          <Link
            className="font-medium text-slate-950 underline underline-offset-4"
            href={isSignUp ? "/sign-in" : "/sign-up"}
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </Link>
        </p>
        {!isSignUp && (
          <p className="mt-3 text-center text-sm text-slate-600">
            <Link className="font-medium text-slate-950 underline underline-offset-4" href="/forgot-password">
              Forgot your password?
            </Link>
          </p>
        )}
        {isSignUp && (
          <p className="mt-3 text-center text-sm text-slate-600">
            Need another confirmation email?{" "}
            <Link className="font-medium text-slate-950 underline underline-offset-4" href="/resend-confirmation">
              Resend it
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
