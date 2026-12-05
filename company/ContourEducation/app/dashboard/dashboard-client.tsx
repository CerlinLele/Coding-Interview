"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SignOutButton } from "@/app/sign-out-button";
import type { ApiError, Consultation } from "@/lib/consultations/types";
import { ConsultationForm } from "./consultation-form";

type StudentDashboardProps = {
  email: string;
};

export function StudentDashboard({ email }: StudentDashboardProps) {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState<Consultation | null>(null);
  const bookingDialog = useRef<HTMLDialogElement>(null);
  const rescheduleDialog = useRef<HTMLDialogElement>(null);

  const loadConsultations = useCallback(async (showLoading: boolean) => {
    if (showLoading) setIsLoading(true);

    const result = await fetchConsultations();
    if (result.error) {
      setLoadError(result.error);
    } else if (result.consultations) {
      setLoadError(null);
      setCurrentTime(Date.now());
      setConsultations(result.consultations);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    void fetchConsultations().then((result) => {
      if (cancelled) return;

      if (result.error) {
        setLoadError(result.error);
      } else if (result.consultations) {
        setCurrentTime(Date.now());
        setConsultations(result.consultations);
      }

      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  async function updateConsultation(
    consultation: Consultation,
    path: string,
    method: "PATCH" | "POST",
    body?: Record<string, boolean>,
  ) {
    setPendingId(consultation.id);
    setActionError(null);

    try {
      const response = await fetch(path, {
        method,
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const result = (await response.json()) as { error?: ApiError };

      if (!response.ok) {
        setActionError(result.error?.message ?? "Could not update this consultation.");
        return;
      }

      await loadConsultations(false);
    } catch {
      setActionError("Could not reach the server. Check your connection and try again.");
    } finally {
      setPendingId(null);
    }
  }

  function openReschedule(consultation: Consultation) {
    setRescheduling(consultation);
    rescheduleDialog.current?.showModal();
  }

  function closeBookingDialog() {
    bookingDialog.current?.close();
  }

  function closeRescheduleDialog() {
    rescheduleDialog.current?.close();
    setRescheduling(null);
  }

  async function cancelConsultation(consultation: Consultation) {
    const confirmed = window.confirm(
      "Cancel this consultation? It will remain in your list as cancelled.",
    );
    if (!confirmed) return;

    await updateConsultation(
      consultation,
      `/api/consultations/${consultation.id}/cancel`,
      "POST",
    );
  }

  const upcoming = consultations.filter(
    (consultation) => new Date(consultation.starts_at).getTime() >= currentTime,
  );
  const past = consultations.filter(
    (consultation) => new Date(consultation.starts_at).getTime() < currentTime,
  );

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-col justify-between gap-6 border-b border-border pb-7 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-medium text-text-subtle">Student dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-text">
            Your consultations
          </h1>
          <p className="mt-2 text-sm text-text-muted">Signed in as {email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="button-primary"
            type="button"
            onClick={() => bookingDialog.current?.showModal()}
          >
            Book consultation
          </button>
          <SignOutButton />
        </div>
      </header>

      {actionError && (
        <p className="form-error mt-6" role="alert">
          {actionError}
        </p>
      )}

      {loadError ? (
        <section className="mt-8 rounded-lg border border-border bg-surface p-6" role="alert">
          <p className="font-medium text-text">{loadError}</p>
          <button
            className="button-secondary mt-4"
            type="button"
            onClick={() => void loadConsultations(true)}
          >
            Try again
          </button>
        </section>
      ) : isLoading ? (
        <section className="mt-8 space-y-3" aria-label="Loading consultations" aria-live="polite">
          <div className="h-32 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-32 animate-pulse rounded-lg bg-slate-200" />
        </section>
      ) : consultations.length === 0 ? (
        <section className="mt-8 rounded-lg border border-border bg-surface px-6 py-12 text-center">
          <h2 className="text-xl font-semibold text-text">No consultations yet</h2>
          <p className="mt-2 text-sm text-text-muted">
            Book a consultation to add it to your schedule.
          </p>
          <button
            className="button-primary mt-5"
            type="button"
            onClick={() => bookingDialog.current?.showModal()}
          >
            Book consultation
          </button>
        </section>
      ) : (
        <div className="mt-8 space-y-10">
          <ConsultationSection
            title="Upcoming"
            consultations={upcoming}
            currentTime={currentTime}
            pendingId={pendingId}
            onComplete={(consultation, completed) =>
              void updateConsultation(consultation, `/api/consultations/${consultation.id}`, "PATCH", {
                completed,
              })
            }
            onReschedule={openReschedule}
            onCancel={(consultation) => void cancelConsultation(consultation)}
          />
          <ConsultationSection
            title="Past consultations"
            consultations={past}
            currentTime={currentTime}
            pendingId={pendingId}
            onComplete={(consultation, completed) =>
              void updateConsultation(consultation, `/api/consultations/${consultation.id}`, "PATCH", {
                completed,
              })
            }
            onReschedule={openReschedule}
            onCancel={(consultation) => void cancelConsultation(consultation)}
          />
        </div>
      )}

      <dialog ref={bookingDialog} className="dashboard-dialog" aria-labelledby="book-dialog-title">
        <div className="dialog-panel">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-text" id="book-dialog-title">
                Book consultation
              </h2>
              <p className="mt-1 text-sm text-text-muted">Add the people and timing for this booking.</p>
            </div>
            <button
              className="button-secondary shrink-0"
              type="button"
              onClick={closeBookingDialog}
              aria-label="Close booking form"
            >
              Close
            </button>
          </div>
          <ConsultationForm
            mode="book"
            onSuccess={() => {
              closeBookingDialog();
              void loadConsultations(false);
            }}
            onCancel={closeBookingDialog}
          />
        </div>
      </dialog>

      <dialog
        ref={rescheduleDialog}
        className="dashboard-dialog"
        aria-labelledby="reschedule-dialog-title"
        onClose={() => setRescheduling(null)}
      >
        {rescheduling && (
          <div className="dialog-panel">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-text" id="reschedule-dialog-title">
                  Reschedule consultation
                </h2>
                <p className="mt-1 text-sm text-text-muted">
                  Choose the new start and end time.
                </p>
              </div>
              <button
                className="button-secondary shrink-0"
                type="button"
                onClick={closeRescheduleDialog}
                aria-label="Close rescheduling form"
              >
                Close
              </button>
            </div>
            <ConsultationForm
              key={rescheduling.id}
              mode="reschedule"
              consultation={rescheduling}
              onSuccess={() => {
                closeRescheduleDialog();
                void loadConsultations(false);
              }}
              onCancel={closeRescheduleDialog}
            />
          </div>
        )}
      </dialog>
    </main>
  );
}

function ConsultationSection({
  title,
  consultations,
  currentTime,
  pendingId,
  onComplete,
  onReschedule,
  onCancel,
}: {
  title: string;
  consultations: Consultation[];
  currentTime: number;
  pendingId: string | null;
  onComplete: (consultation: Consultation, completed: boolean) => void;
  onReschedule: (consultation: Consultation) => void;
  onCancel: (consultation: Consultation) => void;
}) {
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-semibold text-text">{title}</h2>
        <p className="text-sm text-text-subtle">
          {consultations.length} {consultations.length === 1 ? "consultation" : "consultations"}
        </p>
      </div>
      {consultations.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-5 py-6 text-sm text-text-subtle">
          No {title.toLowerCase()}.
        </p>
      ) : (
        <ul className="space-y-3">
          {consultations.map((consultation) => (
            <li key={consultation.id}>
              <ConsultationCard
                consultation={consultation}
                currentTime={currentTime}
                isPending={pendingId === consultation.id}
                anyPending={pendingId !== null}
                onComplete={onComplete}
                onReschedule={onReschedule}
                onCancel={onCancel}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ConsultationCard({
  consultation,
  currentTime,
  isPending,
  anyPending,
  onComplete,
  onReschedule,
  onCancel,
}: {
  consultation: Consultation;
  currentTime: number;
  isPending: boolean;
  anyPending: boolean;
  onComplete: (consultation: Consultation, completed: boolean) => void;
  onReschedule: (consultation: Consultation) => void;
  onCancel: (consultation: Consultation) => void;
}) {
  const isCancelled = consultation.status === "cancelled";
  const isCompleted = consultation.status === "completed";
  const isUpcoming = new Date(consultation.starts_at).getTime() >= currentTime;
  const statusClass = isCancelled
    ? "status-cancelled"
    : isCompleted
      ? "status-completed"
      : isUpcoming
        ? "status-upcoming"
        : "status-incomplete";
  const status = isCancelled
    ? "Cancelled"
    : isCompleted
      ? "Completed"
      : isUpcoming
        ? "Upcoming"
        : "Incomplete";

  return (
    <article className="rounded-lg border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-base font-semibold text-text">
              {consultation.first_name} {consultation.last_name}
            </h3>
            <span className={`status-badge ${statusClass}`}>{status}</span>
          </div>
          <p className="mt-2 text-sm font-medium text-text-muted">
            {formatDateRange(consultation.starts_at, consultation.ends_at)}
          </p>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-text">
            {consultation.reason}
          </p>
        </div>
        {isPending && <span className="text-sm text-text-subtle">Saving...</span>}
      </div>

      {!isCancelled && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
          <button
            className="button-secondary"
            type="button"
            disabled={anyPending}
            onClick={() => onReschedule(consultation)}
          >
            Reschedule
          </button>
          <button
            className="button-secondary"
            type="button"
            disabled={anyPending}
            onClick={() => onComplete(consultation, !isCompleted)}
          >
            {isCompleted ? "Mark incomplete" : "Mark complete"}
          </button>
          <button
            className="button-danger"
            type="button"
            disabled={anyPending}
            onClick={() => onCancel(consultation)}
          >
            Cancel consultation
          </button>
        </div>
      )}
    </article>
  );
}

function formatDateRange(startsAt: string, endsAt: string) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  const endLabel = start.toDateString() === end.toDateString()
    ? timeFormatter.format(end)
    : `${dateFormatter.format(end)} at ${timeFormatter.format(end)}`;

  return `${dateFormatter.format(start)} · ${timeFormatter.format(start)} – ${endLabel}`;
}

async function fetchConsultations(): Promise<
  { consultations: Consultation[]; error?: never } | { consultations?: never; error: string }
> {
  try {
    const response = await fetch("/api/consultations", { cache: "no-store" });
    const result = (await response.json()) as {
      consultations?: Consultation[];
      error?: ApiError;
    };

    if (!response.ok || !result.consultations) {
      return {
        error: result.error?.message ?? "We could not load your consultations. Try again.",
      };
    }

    return { consultations: result.consultations };
  } catch {
    return {
      error: "We could not load your consultations. Check your connection and try again.",
    };
  }
}
