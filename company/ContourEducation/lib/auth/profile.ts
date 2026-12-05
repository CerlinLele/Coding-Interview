import type { SupabaseClient } from "@supabase/supabase-js";

export type ProfileRole = "student" | "admin";

export async function getProfileRole(
  supabase: SupabaseClient,
  userId: string,
): Promise<ProfileRole | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (error || (data?.role !== "student" && data?.role !== "admin")) {
    return null;
  }

  return data.role;
}
