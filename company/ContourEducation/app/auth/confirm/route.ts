import { NextResponse } from "next/server";
import { getProfileRole } from "@/lib/auth/profile";
import { isRecoverySession } from "@/lib/auth/recovery-session";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const redirect = (path: string) =>
    NextResponse.redirect(new URL(path, request.url), {
      status: 303,
      headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
    });
  const invalidLink = () => redirect("/sign-in?error=invalid-auth-link");
  const code = searchParams.get("code");
  if (!code || searchParams.has("error") || searchParams.has("error_code")) {
    return invalidLink();
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.session) {
    return invalidLink();
  }

  if (await isRecoverySession(supabase)) {
    return redirect("/reset-password");
  }

  const role = await getProfileRole(supabase, data.user.id);
  if (!role) {
    await supabase.auth.signOut({ scope: "local" });
    return redirect("/sign-in?error=profile-unavailable");
  }
  return redirect(role === "admin" ? "/admin" : "/dashboard");
}
