import { NextResponse } from "next/server";
import { readCredentials } from "@/lib/auth/credentials";
import { getProfileRole } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const parsed = await readCredentials(request);
  if (parsed.error) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.credentials.email,
    password: parsed.credentials.password,
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: { field: "form", message: "Invalid email or password." } },
      { status: 401 },
    );
  }

  const role = await getProfileRole(supabase, data.user.id);
  if (!role) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: { field: "form", message: "Your profile is unavailable." } },
      { status: 500 },
    );
  }

  return NextResponse.json({
    redirectTo: role === "admin" ? "/admin" : "/dashboard",
  });
}
