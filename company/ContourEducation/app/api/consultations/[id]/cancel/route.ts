import { NextResponse } from "next/server";
import { jsonError } from "@/lib/consultations/http";
import { CONSULTATION_COLUMNS } from "@/lib/consultations/types";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  _request: Request,
  context: RouteContext<"/api/consultations/[id]/cancel">,
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonError({ field: "form", message: "Authentication required." }, 401);
  }

  const { id } = await context.params;
  if (!UUID.test(id)) {
    return notFound();
  }

  const { data, error } = await supabase
    .from("consultations")
    .update({ status: "cancelled" })
    .eq("id", id)
    .eq("student_id", user.id)
    .neq("status", "cancelled")
    .select(CONSULTATION_COLUMNS)
    .maybeSingle();

  if (error) {
    return jsonError({ field: "form", message: "Could not cancel this consultation." }, 500);
  }

  if (data) {
    return NextResponse.json({ consultation: data });
  }

  const { data: existing, error: lookupError } = await supabase
    .from("consultations")
    .select("id, status")
    .eq("id", id)
    .eq("student_id", user.id)
    .maybeSingle();

  if (lookupError) {
    return jsonError({ field: "form", message: "Could not cancel this consultation." }, 500);
  }

  if (!existing) return notFound();

  if (existing.status === "cancelled") {
    return jsonError({ field: "form", message: "This consultation is already cancelled." }, 409);
  }

  return jsonError(
    { field: "form", message: "This consultation changed. Refresh and try again." },
    409,
  );
}

function notFound() {
  return NextResponse.json(
    { error: { field: "form", message: "Consultation not found." } },
    { status: 404 },
  );
}
