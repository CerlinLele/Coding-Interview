import { redirect } from "next/navigation";
import { SignOutButton } from "@/app/sign-out-button";
import { AdminConsultationList } from "@/app/admin/consultation-list";
import { getProfileRole } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const role = await getProfileRole(supabase, user.id);
  if (role !== "admin") {
    return null;
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-col justify-between gap-6 border-b border-border pb-7 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-medium text-text-subtle">Admin view</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-text">
            All consultations
          </h1>
          <p className="mt-2 text-sm text-text-muted">Signed in as {user.email}</p>
        </div>
        <SignOutButton />
      </header>
      <AdminConsultationList />
    </main>
  );
}
