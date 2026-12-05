import { NextResponse } from "next/server";
import { getProfileRole } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import { CONSULTATION_ROW_LIMIT } from "@/lib/consultations/types";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const role = await getProfileRole(supabase, user.id);
  if (role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("consultation_admin_rows")
    .select("id, student_email, first_name, last_name, reason, starts_at, ends_at, status")
    .order("starts_at", { ascending: false })
    .limit(CONSULTATION_ROW_LIMIT);

  if (error) {
    return NextResponse.json({ error: "Could not load consultations." }, { status: 500 });
  }

  return NextResponse.json(
    { consultations: data },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
