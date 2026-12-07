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
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  if ((!code && !tokenHash) || searchParams.has("error") || searchParams.has("error_code")) {
    return invalidLink();
  }

  const supabase = await createClient();
  const response = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash
      ? await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: type === "recovery" ? "recovery" : "signup",
        })
      : null;
  if (!response) {
    return invalidLink();
  }
  const { data, error } = response;
  if (error || !data.session || !data.user) {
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
