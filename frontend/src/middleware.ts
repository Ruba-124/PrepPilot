import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { safeParseMockUser } from "@/lib/mock-auth";

async function verifyEdgeSessionCookie(request: NextRequest): Promise<boolean> {
  const ccCookie = request.cookies.get("cc_session")?.value;
  const ccSig = request.cookies.get("cc_auth_sig")?.value;
  if (!ccCookie || !ccSig || typeof crypto?.subtle === "undefined") return false;
  const parsed = safeParseMockUser(ccCookie);
  if (!parsed?.id) return false;

  const secret =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SESSION_SECRET ||
    "preppilot-local-fallback-secret";

  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(ccCookie));
    const expected = Array.from(new Uint8Array(sigBuf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    if (expected.length !== ccSig.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) {
      diff |= expected.charCodeAt(i) ^ ccSig.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname.startsWith("/admin");
  const protectedRoutes = ["/dashboard", "/my-learning", "/upload", "/interview"];
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));

  // Public routes need zero Supabase network checks
  if (!isAdminRoute && !isProtected) {
    return NextResponse.next({ request });
  }

  // Check for mock showcase session cookie
  const mockCookie = request.cookies.get("mock_user_session")?.value;
  const mockUser = safeParseMockUser(mockCookie);

  // Fast-path for student routes when locally signed cc_session or showcase cookie is valid (0ms vs remote Supabase Auth)
  if (!isAdminRoute && isProtected) {
    if (mockUser && mockUser.id) {
      return NextResponse.next({ request });
    }
    if (await verifyEdgeSessionCookie(request)) {
      return NextResponse.next({ request });
    }
  }

  let supabaseResponse = NextResponse.next({ request });
  let realUser: { id: string; email?: string } | null = null;
  let supabaseClient: any = null;

  // Initialize Supabase Server Client only when needed (admin portal or missing local session)
  try {
    supabaseClient = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabaseClient.auth.getUser();
    realUser = user;
  } catch {
    // Supabase unreachable or unconfigured
  }

  // Effective user for normal user routes
  const effectiveUser = mockUser && mockUser.id ? mockUser : realUser;

  // ------------------------------------------------------------
  // ADMIN ROUTE PROTECTION (/admin/*)
  // ------------------------------------------------------------
  if (isAdminRoute) {
    const isAdminLogin = pathname === "/admin/login";

    if (isAdminLogin) {
      // If real authenticated admin user visits /admin/login, redirect to /admin/dashboard
      if (realUser && !mockUser) {
        try {
          const { data: profile } = await supabaseClient
            .from("profiles")
            .select("role")
            .eq("id", realUser.id)
            .single();

          if (profile?.role === "admin") {
            const redirectUrl = request.nextUrl.clone();
            redirectUrl.pathname = "/admin/dashboard";
            return NextResponse.redirect(redirectUrl);
          }
        } catch {}
      }
      return supabaseResponse;
    }

    // Protect all other /admin/* routes
    // Rule 46: Mock accounts are strictly prohibited from accessing admin portal
    if (mockUser) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/login";
      redirectUrl.searchParams.set(
        "error",
        "Mock demo accounts do not have administrator permissions. Please log in with an administrator account."
      );
      return NextResponse.redirect(redirectUrl);
    }

    if (!realUser) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/login";
      redirectUrl.searchParams.set("redirectTo", pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Verify role === 'admin' from Supabase database
    try {
      const { data: profile } = await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", realUser.id)
        .single();

      if (!profile || profile.role !== "admin") {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = "/admin/login";
        redirectUrl.searchParams.set(
          "error",
          "You are not authorized to access the admin portal."
        );
        return NextResponse.redirect(redirectUrl);
      }
    } catch {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/login";
      redirectUrl.searchParams.set("error", "Database authorization error.");
      return NextResponse.redirect(redirectUrl);
    }

    return supabaseResponse;
  }

  // ------------------------------------------------------------
  // USER PROTECTED ROUTES (/dashboard, /my-learning, /upload, /interview)
  // ------------------------------------------------------------
  if (isProtected && !effectiveUser) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
