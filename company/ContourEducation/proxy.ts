import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/env";
import { getProfileRole } from "@/lib/auth/profile";

export async function proxy(request: NextRequest) {
  const { url, publishableKey } = getSupabaseConfig();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const withSessionCookies = (nextResponse: NextResponse) => {
    for (const cookie of response.cookies.getAll()) {
      nextResponse.cookies.set(cookie);
    }

    return nextResponse;
  };

  const redirect = (path: string) =>
    withSessionCookies(NextResponse.redirect(new URL(path, request.url)));

  const json = (body: Record<string, string>, status: number) =>
    withSessionCookies(NextResponse.json(body, { status }));

  const pathname = request.nextUrl.pathname;
  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isConsultationsApi =
    pathname === "/api/consultations" || pathname.startsWith("/api/consultations/");
  const isAdminApi =
    pathname === "/api/admin/consultations" ||
    pathname.startsWith("/api/admin/consultations/");

  const role = user ? await getProfileRole(supabase, user.id) : null;

  if (!user && (isDashboard || isAdminPage || isConsultationsApi || isAdminApi)) {
    if (isConsultationsApi || isAdminApi) {
      return json({ error: "Authentication required." }, 401);
    }

    return redirect("/sign-in");
  }

  if (user && isAuthPage) {
    return redirect(role === "admin" ? "/admin" : "/dashboard");
  }

  if (user && (isAdminPage || isAdminApi) && role !== "admin") {
    if (isAdminApi) {
      return json({ error: "Admin access required." }, 403);
    }

    return json({ error: "Admin access required." }, 403);
  }

  if (user && isDashboard && role === "admin") {
    return redirect("/admin");
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/sign-in",
    "/sign-up",
    "/api/consultations/:path*",
    "/api/admin/consultations/:path*",
  ],
};
