import { redirect } from "next/navigation";
import { StudentDashboard } from "@/app/dashboard/dashboard-client";
import { getProfileRole } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const role = await getProfileRole(supabase, user.id);
  if (role === "admin") {
    redirect("/admin");
  }

  return <StudentDashboard email={user.email ?? "your account"} />;
}
