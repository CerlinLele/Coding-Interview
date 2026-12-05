"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function signOut() {
    setIsSubmitting(true);
    const response = await fetch("/api/auth/sign-out", { method: "POST" });
    const result = (await response.json()) as { redirectTo?: string };
    router.replace(result.redirectTo ?? "/sign-in");
    router.refresh();
  }

  return (
    <button
      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
      type="button"
      onClick={signOut}
      disabled={isSubmitting}
    >
      {isSubmitting ? "Signing out…" : "Sign out"}
    </button>
  );
}
