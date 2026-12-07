export type AuthCredentials = {
  email: string;
  password: string;
};

export type AuthError = {
  field: "email" | "password" | "form";
  message: string;
};

export async function readAuthBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.body) {
    return {};
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const parsed: unknown = JSON.parse(await request.text() || "null");
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : {};
  }

  return Object.fromEntries(await request.formData());
}

export function readEmail(value: unknown) {
  const email = typeof value === "string" ? value.trim() : "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export function readPassword(value: unknown) {
  return typeof value === "string" && value.length >= 8 ? value : null;
}

export const invalidEmail = { field: "email", message: "Enter a valid email address." } as const;
export const invalidPassword = {
  field: "password",
  message: "Password must be at least 8 characters.",
} as const;

export async function readCredentials(request: Request): Promise<
  | { credentials: AuthCredentials; error?: never }
  | { credentials?: never; error: AuthError }
> {
  let body: Record<string, unknown>;

  try {
    body = await readAuthBody(request);
  } catch {
    return {
      error: { field: "form", message: "Enter your email and password." },
    };
  }

  const email = readEmail(body.email);
  if (!email) {
    return { error: invalidEmail };
  }

  const password = readPassword(body.password);
  if (!password) {
    return { error: invalidPassword };
  }

  return { credentials: { email, password } };
}
