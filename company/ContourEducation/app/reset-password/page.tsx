import { redirect } from "next/navigation";
import { RecoveryForm } from "@/app/recovery-form";
import { isRecoverySession } from "@/lib/auth/recovery-session";
import { createClient } from "@/lib/supabase/server";

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  if (!(await isRecoverySession(supabase))) {
    redirect("/forgot-password");
  }
  return <RecoveryForm mode="reset-password" />;
}
