"use client";

import { useEffect, useState } from "react";
import type { AdminConsultation } from "@/lib/consultations/types";

export function AdminConsultationList() {
  const [consultations, setConsultations] = useState<AdminConsultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadConsultations() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await fetch("/api/admin/consultations", { cache: "no-store" });
        const result = (await response.json()) as {
          consultations?: AdminConsultation[];
        };

        if (!response.ok || !Array.isArray(result.consultations)) {
          if (!cancelled) {
            setLoadError("We could not load consultations. Try again.");
          }
          return;
        }

        if (!cancelled) {
          setConsultations(result.consultations);
        }
      } catch {
        if (!cancelled) {
          setLoadError("We could not reach the server. Check your connection and try again.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadConsultations();

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  if (isLoading) {
    return (
      <section className="mt-8" aria-label="Loading consultations" aria-live="polite">
        <div className="h-32 animate-pulse rounded-lg bg-slate-200" />
        <p className="sr-only">Loading consultations...</p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="mt-8 rounded-lg border border-border bg-surface p-6" role="alert">
        <p className="font-medium text-text">{loadError}</p>
        <button
          className="button-secondary mt-4"
          type="button"
          onClick={() => setReloadCount((count) => count + 1)}
        >
          Try again
        </button>
      </section>
    );
  }

  if (consultations.length === 0) {
    return (
      <section className="mt-8 rounded-lg border border-dashed border-border bg-surface px-6 py-12 text-center">
        <h2 className="text-xl font-semibold text-text">No consultations yet</h2>
      </section>
    );
  }

  return (
    <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-surface">
      <table className="w-full min-w-[980px] border-collapse text-left text-sm">
        <caption className="sr-only">All consultations, newest start time first</caption>
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-text-subtle">
          <tr>
            <th className="px-4 py-3" scope="col">Student email</th>
            <th className="px-4 py-3" scope="col">First name</th>
            <th className="px-4 py-3" scope="col">Last name</th>
            <th className="px-4 py-3" scope="col">Reason</th>
            <th className="px-4 py-3" scope="col">Date and time</th>
            <th className="px-4 py-3" scope="col">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {consultations.map((consultation) => (
            <tr className="align-top" key={consultation.id}>
              <td className="max-w-xs break-words px-4 py-4 text-text">
                {consultation.student_email ?? "No email available"}
              </td>
              <td className="px-4 py-4 text-text">{consultation.first_name}</td>
              <td className="px-4 py-4 text-text">{consultation.last_name}</td>
              <td className="max-w-sm whitespace-pre-wrap break-words px-4 py-4 text-text">
                {consultation.reason}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-text">
                {formatDateRange(consultation.starts_at, consultation.ends_at)}
              </td>
              <td className="px-4 py-4">
                <span className={`status-badge ${getStatusClass(consultation.status)}`}>
                  {getStatusLabel(consultation.status)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatDateRange(startsAt: string, endsAt: string) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
  const timeFormatter = new Intl.DateTimeFormat(undefined, { timeStyle: "short" });
  const startDate = dateFormatter.format(start);
  const endDate = dateFormatter.format(end);
  const startTime = timeFormatter.format(start);
  const endTime = timeFormatter.format(end);

  return startDate === endDate
    ? `${startDate}, ${startTime} – ${endTime}`
    : `${startDate}, ${startTime} – ${endDate}, ${endTime}`;
}

function getStatusLabel(status: AdminConsultation["status"]) {
  switch (status) {
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return "Scheduled";
  }
}

function getStatusClass(status: AdminConsultation["status"]) {
  return status === "cancelled" ? "status-cancelled" : "status-upcoming";
}
