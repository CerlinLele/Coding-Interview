import { redirect } from "next/navigation";
import { SignOutButton } from "@/app/sign-out-button";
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
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <header className="flex items-start justify-between gap-6">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
            Admin view
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-950">All consultations</h1>
          <p className="mt-2 text-slate-600">Signed in as {user.email}</p>
        </div>
        <SignOutButton />
      </header>
      <section className="mt-10 rounded-2xl border border-dashed border-slate-300 p-8 text-slate-600">
        The consultation list will be available here.
      </section>
    </main>
  );
}
