import { NextResponse } from "next/server";
import { invalidPassword, readAuthBody, readPassword } from "@/lib/auth/credentials";
import { isRecoverySession } from "@/lib/auth/recovery-session";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!(await isRecoverySession(supabase))) {
    return NextResponse.json(
      { error: { field: "form", message: "Open a valid password reset link first." } },
      { status: 401 },
    );
  }

  const body = await readAuthBody(request).catch(() => ({} as Record<string, unknown>));
  const password = readPassword(body.password);
  if (!password) {
    return NextResponse.json({ error: invalidPassword }, { status: 400 });
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "session_not_found" || error.status === 401) {
      return NextResponse.json(
        { error: { field: "form", message: "Open a valid password reset link first." } },
        { status: 401 },
      );
    }
    if (error.code === "same_password" || error.code === "weak_password") {
      return NextResponse.json(
        { error: { field: "password", message: error.message } },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: { field: "form", message: "Could not reset your password. Try again." } },
      { status: 503 },
    );
  }

  const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
  if (signOutError) {
    return NextResponse.json(
      { error: { field: "form", message: "Your password changed. Sign out before signing in again." } },
      { status: 503 },
    );
  }

  return NextResponse.redirect(new URL("/sign-in?password=updated", request.url), 303);
}
