export type ConsultationStatus = "scheduled" | "completed" | "cancelled";

export type Consultation = {
  id: string;
  student_id: string;
  first_name: string;
  last_name: string;
  reason: string;
  starts_at: string;
  ends_at: string;
  status: ConsultationStatus;
  created_at: string;
  updated_at: string;
};

export type AdminConsultation = Pick<
  Consultation,
  "id" | "first_name" | "last_name" | "reason" | "starts_at" | "ends_at" | "status"
> & {
  student_email: string | null;
};

export type ConsultationField =
  | "first_name"
  | "last_name"
  | "reason"
  | "starts_at"
  | "ends_at"
  | "completed"
  | "form";

export type ApiError = {
  field: ConsultationField;
  message: string;
};

export const CONSULTATION_COLUMNS =
  "id, student_id, first_name, last_name, reason, starts_at, ends_at, status, created_at, updated_at";

export const CONSULTATION_ROW_LIMIT = 1000;
