"use client";

import { useState, type FormEvent } from "react";
import type { ApiError, Consultation } from "@/lib/consultations/types";

type ConsultationFormProps =
  | {
      mode: "book";
      onSuccess: () => void;
      onCancel: () => void;
    }
  | {
      mode: "reschedule";
      consultation: Consultation;
      onSuccess: () => void;
      onCancel: () => void;
    };

type FormErrors = Partial<Record<ApiError["field"], string>>;

export function ConsultationForm(props: ConsultationFormProps) {
  const { mode, onSuccess, onCancel } = props;
  const consultation = props.mode === "reschedule" ? props.consultation : undefined;
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBooking = mode === "book";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const startsAt = toIsoTimestamp(String(formData.get("starts_at") ?? ""));
    const endsAt = toIsoTimestamp(String(formData.get("ends_at") ?? ""));

    if (!startsAt || !endsAt) {
      setErrors({
        ...(!startsAt ? { starts_at: "Enter a valid local start date and time." } : {}),
        ...(!endsAt ? { ends_at: "Enter a valid local end date and time." } : {}),
      });
      setIsSubmitting(false);
      return;
    }

    const payload = isBooking
      ? {
          first_name: formData.get("first_name"),
          last_name: formData.get("last_name"),
          reason: formData.get("reason"),
          starts_at: startsAt,
          ends_at: endsAt,
        }
      : { starts_at: startsAt, ends_at: endsAt };

    try {
      const response = await fetch(
        isBooking ? "/api/consultations" : `/api/consultations/${consultation?.id}`,
        {
          method: isBooking ? "POST" : "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = (await response.json()) as { error?: ApiError };

      if (!response.ok) {
        setErrors({
          [result.error?.field ?? "form"]:
            result.error?.message ?? "Could not save this consultation.",
        });
        return;
      }

      form.reset();
      onSuccess();
    } catch {
      setErrors({ form: "Could not reach the server. Check your connection and try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  const startDefault = consultation ? toLocalDateTime(consultation.starts_at) : "";
  const endDefault = consultation ? toLocalDateTime(consultation.ends_at) : "";

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {errors.form && (
        <p className="form-error" role="alert">
          {errors.form}
        </p>
      )}

      {isBooking && (
        <>
          <TextField
            label="First name"
            name="first_name"
            maxLength={80}
            error={errors.first_name}
            autoComplete="given-name"
          />
          <TextField
            label="Last name"
            name="last_name"
            maxLength={80}
            error={errors.last_name}
            autoComplete="family-name"
          />
          <div className="form-field">
            <label className="form-label" htmlFor="reason">
              Reason for consultation
            </label>
            <textarea
              className="form-control min-h-28 resize-y"
              id="reason"
              name="reason"
              maxLength={1000}
              required
              aria-invalid={Boolean(errors.reason)}
              aria-describedby={errors.reason ? "reason-error" : undefined}
            />
            {errors.reason && (
              <p className="field-error" id="reason-error">
                {errors.reason}
              </p>
            )}
          </div>
        </>
      )}

      <DateTimeField
        id="starts_at"
        label="Consultation starts"
        defaultValue={startDefault}
        error={errors.starts_at}
      />
      <DateTimeField
        id="ends_at"
        label="Consultation ends"
        defaultValue={endDefault}
        error={errors.ends_at}
      />
      <p className="-mt-2 text-sm text-text-subtle">
        Date and time are shown in your local timezone. The start must be in the future.
      </p>

      <div className="flex flex-wrap justify-end gap-3 pt-1">
        <button className="button-secondary" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="button-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : isBooking
              ? "Book consultation"
              : "Save new time"}
        </button>
      </div>
    </form>
  );
}

function TextField({
  label,
  name,
  maxLength,
  error,
  autoComplete,
}: {
  label: string;
  name: "first_name" | "last_name";
  maxLength: number;
  error?: string;
  autoComplete: string;
}) {
  return (
    <div className="form-field">
      <label className="form-label" htmlFor={name}>
        {label}
      </label>
      <input
        className="form-control"
        id={name}
        name={name}
        type="text"
        autoComplete={autoComplete}
        maxLength={maxLength}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
      />
      {error && (
        <p className="field-error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function DateTimeField({
  id,
  label,
  defaultValue,
  error,
}: {
  id: "starts_at" | "ends_at";
  label: string;
  defaultValue: string;
  error?: string;
}) {
  return (
    <div className="form-field">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      <input
        className="form-control"
        id={id}
        name={id}
        type="datetime-local"
        defaultValue={defaultValue}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function toIsoTimestamp(value: string): string | null {
  if (!value) return null;

  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || toLocalDateTime(parsed) !== value) {
    return null;
  }

  return parsed.toISOString();
}

function toLocalDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
