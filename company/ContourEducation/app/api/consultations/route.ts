import { NextResponse } from "next/server";
import { jsonError } from "@/lib/consultations/http";
import { CONSULTATION_COLUMNS, CONSULTATION_ROW_LIMIT } from "@/lib/consultations/types";
import { readJsonObject, validateConsultationInput } from "@/lib/consultations/validation";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonError({ field: "form", message: "Authentication required." }, 401);
  }

  const { data, error } = await supabase
    .from("consultations")
    .select(CONSULTATION_COLUMNS)
    .eq("student_id", user.id)
    .order("starts_at", { ascending: false })
    .limit(CONSULTATION_ROW_LIMIT);

  if (error) {
    return jsonError({ field: "form", message: "Could not load consultations." }, 500);
  }

  return NextResponse.json({ consultations: data });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonError({ field: "form", message: "Authentication required." }, 401);
  }

  const body = await readJsonObject(request);
  if (!body) {
    return jsonError({ field: "form", message: "Submit a valid JSON object." }, 400);
  }

  const parsed = validateConsultationInput(body);
  if (parsed.error) {
    return jsonError(parsed.error, 400);
  }

  const { data, error } = await supabase
    .from("consultations")
    .insert({ ...parsed.value, student_id: user.id })
    .select(CONSULTATION_COLUMNS)
    .single();

  if (error) {
    return jsonError({ field: "form", message: "Could not book this consultation." }, 500);
  }

  return NextResponse.json({ consultation: data }, { status: 201 });
}
