import type { SupabaseClient } from "@supabase/supabase-js";

export async function isRecoverySession(supabase: SupabaseClient) {
  const { data } = await supabase.auth.getClaims();
  return data?.claims.amr?.some((entry) =>
    (typeof entry === "string" ? entry : entry.method) === "recovery",
  ) ?? false;
}
