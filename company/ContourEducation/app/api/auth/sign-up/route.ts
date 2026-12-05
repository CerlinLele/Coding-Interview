import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { readCredentials } from "@/lib/auth/credentials";

export async function POST(request: Request) {
  const parsed = await readCredentials(request);
  if (parsed.error) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.credentials.email,
    password: parsed.credentials.password,
  });

  if (error) {
    return NextResponse.json(
      { error: { field: "form", message: error.message } },
      { status: 400 },
    );
  }

  return NextResponse.json({ redirectTo: "/dashboard" }, { status: 201 });
}
