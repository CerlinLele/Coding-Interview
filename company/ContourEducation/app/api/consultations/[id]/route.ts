import { NextResponse } from "next/server";
import { jsonError } from "@/lib/consultations/http";
import {
  CONSULTATION_COLUMNS,
  type Consultation,
} from "@/lib/consultations/types";
import {
  fieldError,
  readJsonObject,
  validateFutureInterval,
  validateIsoField,
} from "@/lib/consultations/validation";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/consultations/[id]">,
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

  const body = await readJsonObject(request);
  if (!body) {
    return jsonError({ field: "form", message: "Submit a valid JSON object." }, 400);
  }

  const hasStart = Object.hasOwn(body, "starts_at");
  const hasEnd = Object.hasOwn(body, "ends_at");
  const hasCompleted = Object.hasOwn(body, "completed");
  if (!hasStart && !hasEnd && !hasCompleted) {
    return jsonError({ field: "form", message: "Choose a change to make." }, 400);
  }

  if (hasCompleted && typeof body.completed !== "boolean") {
    return jsonError(
      fieldError("completed", "Choose whether this consultation is complete."),
      400,
    );
  }

  const startsAt = hasStart ? validateIsoField(body.starts_at, "starts_at") : null;
  if (startsAt?.error) return jsonError(startsAt.error, 400);

  const endsAt = hasEnd ? validateIsoField(body.ends_at, "ends_at") : null;
  if (endsAt?.error) return jsonError(endsAt.error, 400);

  const { data: current, error: lookupError } = await supabase
    .from("consultations")
    .select("id, starts_at, ends_at, status")
    .eq("id", id)
    .eq("student_id", user.id)
    .maybeSingle();

  if (lookupError) {
    return jsonError({ field: "form", message: "Could not update this consultation." }, 500);
  }

  if (!current) {
    return notFound();
  }

  if (current.status === "cancelled") {
    return jsonError({ field: "form", message: "Cancelled consultations cannot be changed." }, 409);
  }

  const nextStartsAt = startsAt?.value ?? current.starts_at;
  const nextEndsAt = endsAt?.value ?? current.ends_at;

  if (hasStart || hasEnd) {
    const intervalError = validateFutureInterval(nextStartsAt, nextEndsAt);
    if (intervalError) return jsonError(intervalError, 400);
  }

  const changes: Record<string, string> = {};
  if (hasStart) changes.starts_at = nextStartsAt;
  if (hasEnd) changes.ends_at = nextEndsAt;
  if (hasCompleted) {
    changes.status = body.completed ? "completed" : "scheduled";
  }

  const { data: updated, error: updateError } = await supabase
    .from("consultations")
    .update(changes)
    .eq("id", id)
    .eq("student_id", user.id)
    .eq("status", current.status)
    .select(CONSULTATION_COLUMNS)
    .maybeSingle();

  if (updateError) {
    return jsonError({ field: "form", message: "Could not update this consultation." }, 500);
  }

  if (!updated) {
    return reportConcurrentChange(supabase, id, user.id);
  }

  return NextResponse.json({ consultation: updated as Consultation });
}

async function reportConcurrentChange(
  supabase: Awaited<ReturnType<typeof createClient>>,
  id: string,
  studentId: string,
) {
  const { data: current } = await supabase
    .from("consultations")
    .select("id, status")
    .eq("id", id)
    .eq("student_id", studentId)
    .maybeSingle();

  if (!current) return notFound();

  if (current.status === "cancelled") {
    return jsonError({ field: "form", message: "Cancelled consultations cannot be changed." }, 409);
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
