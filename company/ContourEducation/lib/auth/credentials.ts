export type AuthCredentials = {
  email: string;
  password: string;
};

type AuthError = {
  field: "email" | "password" | "form";
  message: string;
};

export async function readCredentials(request: Request): Promise<
  | { credentials: AuthCredentials; error?: never }
  | { credentials?: never; error: AuthError }
> {
  let body: Record<string, unknown>;

  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const parsed = await request.json();
      body = parsed && typeof parsed === "object" ? parsed : {};
    } else {
      const formData = await request.formData();
      body = Object.fromEntries(formData.entries());
    }
  } catch {
    return {
      error: { field: "form", message: "Enter your email and password." },
    };
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return {
      error: { field: "email", message: "Enter a valid email address." },
    };
  }

  if (password.length < 8) {
    return {
      error: {
        field: "password",
        message: "Password must be at least 8 characters.",
      },
    };
  }

  return { credentials: { email, password } };
}
