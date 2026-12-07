import { requestRecoveryEmail } from "@/lib/auth/recovery-email";

export function POST(request: Request) {
  return requestRecoveryEmail(request, "confirmation");
}
