import type { ApiError, ConsultationField } from "./types";

const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f]/u;
const ISO_TIMESTAMP =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|[+-](\d{2}):(\d{2}))$/;

export type ConsultationInput = {
  first_name: string;
  last_name: string;
  reason: string;
  starts_at: string;
  ends_at: string;
};

export type ValidationResult<T> =
  | { value: T; error?: never }
  | { value?: never; error: ApiError };

export async function readJsonObject(
  request: Request,
): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await request.json();
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return null;
    }

    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function validateConsultationInput(
  body: Record<string, unknown>,
): ValidationResult<ConsultationInput> {
  const firstName = readText(body.first_name, "first_name", 80);
  if (firstName.error) return firstName;

  const lastName = readText(body.last_name, "last_name", 80);
  if (lastName.error) return lastName;

  const reason = readText(body.reason, "reason", 1000);
  if (reason.error) return reason;

  if (typeof body.starts_at !== "string" || !isValidIsoTimestamp(body.starts_at)) {
    return { error: fieldError("starts_at", "Enter a valid consultation start time.") };
  }

  if (typeof body.ends_at !== "string" || !isValidIsoTimestamp(body.ends_at)) {
    return { error: fieldError("ends_at", "Enter a valid consultation end time.") };
  }

  const intervalError = validateFutureInterval(body.starts_at, body.ends_at);
  if (intervalError) return { error: intervalError };

  return {
    value: {
      first_name: firstName.value,
      last_name: lastName.value,
      reason: reason.value,
      starts_at: body.starts_at,
      ends_at: body.ends_at,
    },
  };
}

export function validateIsoField(
  value: unknown,
  field: "starts_at" | "ends_at",
): ValidationResult<string> {
  if (typeof value !== "string" || !isValidIsoTimestamp(value)) {
    return {
      error: fieldError(
        field,
        field === "starts_at"
          ? "Enter a valid consultation start time."
          : "Enter a valid consultation end time.",
      ),
    };
  }

  return { value };
}

export function validateFutureInterval(
  startsAt: string,
  endsAt: string,
): ApiError | null {
  const startTime = Date.parse(startsAt);
  const endTime = Date.parse(endsAt);

  if (startTime <= Date.now()) {
    return fieldError("starts_at", "The consultation must start in the future.");
  }

  if (endTime <= startTime) {
    return fieldError("ends_at", "The consultation must end after it starts.");
  }

  return null;
}

export function fieldError(field: ConsultationField, message: string): ApiError {
  return { field, message };
}

function readText(
  value: unknown,
  field: "first_name" | "last_name" | "reason",
  maxLength: number,
): ValidationResult<string> {
  if (typeof value !== "string") {
    return { error: fieldError(field, "This field is required.") };
  }

  const trimmed = value.trim();
  if (trimmed.length === 0 || Array.from(trimmed).length > maxLength) {
    return {
      error: fieldError(field, `Enter between 1 and ${maxLength} characters.`),
    };
  }

  if (CONTROL_CHARACTERS.test(trimmed)) {
    return { error: fieldError(field, "Control characters are not allowed.") };
  }

  return { value: trimmed };
}

function isValidIsoTimestamp(value: string): boolean {
  const match = ISO_TIMESTAMP.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offsetHour = Number(match[8] ?? 0);
  const offsetMinute = Number(match[9] ?? 0);

  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    hour > 23 ||
    minute > 59 ||
    second > 59 ||
    offsetHour > 23 ||
    offsetMinute > 59
  ) {
    return false;
  }

  const datePart = value.slice(0, 10);
  const parsedDate = new Date(`${datePart}T00:00:00.000Z`);
  if (
    !Number.isFinite(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== datePart
  ) {
    return false;
  }

  return Number.isFinite(Date.parse(value));
}
