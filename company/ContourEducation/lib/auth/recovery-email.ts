import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { invalidEmail, readAuthBody, readEmail } from "@/lib/auth/credentials";
import { createClient } from "@/lib/supabase/server";

type EmailPurpose = "recovery" | "confirmation";
const cooldownSeconds = 60;
const requests = new Map<string, number>();

export function confirmationUrl(request: Request) {
  return new URL("/auth/confirm", request.url).href;
}

export async function requestRecoveryEmail(request: Request, purpose: EmailPurpose) {
  const body = await readAuthBody(request).catch(() => null);
  let email = readEmail(body?.email);
  const supabase = await createClient();

  if (purpose === "confirmation" && body && !("email" in body)) {
    const { data } = await supabase.auth.getUser();
    email = readEmail(data.user?.email);
  }

  if (!email) {
    return NextResponse.json({ error: invalidEmail }, { status: 400 });
  }

  // Apply the same app cooldown to every address before asking Auth to send.
  const key = createHash("sha256").update(`${purpose}:${email.toLowerCase()}`).digest("hex");
  const now = Date.now();
  for (const [address, expiresAt] of requests) {
    if (expiresAt <= now) requests.delete(address);
    else break;
  }
  const expiresAt = requests.get(key);
  if (expiresAt) {
    return NextResponse.json(
      { error: { field: "form", message: "Wait before requesting another email." } },
      { status: 429, headers: { "Retry-After": String(Math.ceil((expiresAt - now) / 1000)) } },
    );
  }
  requests.set(key, now + cooldownSeconds * 1000);

  const redirectTo = confirmationUrl(request);
  const { error } = purpose === "recovery"
    ? await supabase.auth.resetPasswordForEmail(email, { redirectTo })
    : await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: redirectTo } });

  if (error?.code === "email_address_invalid" || error?.code === "validation_failed") {
    requests.delete(key);
    return NextResponse.json({ error: invalidEmail }, { status: 400 });
  }

  if (error && (!error.status || error.status >= 500)) {
    console.error("Supabase could not process an account recovery email.", {
      purpose,
      status: error.status,
      code: error.code,
    });
  }

  const message = purpose === "recovery"
    ? "If an account exists for that address, we’ll send a password reset link."
    : "If that account needs confirmation, we’ll send a new confirmation link.";
  return NextResponse.json({ message });
}
