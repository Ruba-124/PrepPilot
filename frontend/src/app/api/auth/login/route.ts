import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { SESSION_COOKIE_NAME, SESSION_SIG_COOKIE_NAME, signSessionValue } from "@/lib/auth-session";
import { MOCK_AUTH_COOKIE } from "@/lib/mock-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { error: "Please enter your password." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const adminDb = getSupabaseAdminClient();
    let authenticatedUser: {
      id: string;
      email: string;
      fullName: string;
      targetRole: string;
      role: "user" | "admin";
    } | null = null;

    // 1. Attempt Supabase Auth login
    try {
      const supabaseServer = await createSupabaseServerClient();
      const { data: authData, error: authErr } = await supabaseServer.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (!authErr && authData.user) {
        const userId = authData.user.id;
        // Fetch matching profile from public.profiles
        let profile = null;
        if (adminDb) {
          const { data } = await adminDb
            .from("profiles")
            .select("*")
            .eq("id", userId)
            .single();
          profile = data;
        }

        const resolvedName =
          profile?.full_name ||
          authData.user.user_metadata?.full_name ||
          authData.user.user_metadata?.name ||
          cleanEmail.split("@")[0] ||
          "User";
        const resolvedTargetRole =
          profile?.target_role ||
          authData.user.user_metadata?.target_role ||
          "Full Stack Engineer";
        const resolvedRole =
          profile?.role === "admin" || authData.user.user_metadata?.role === "admin"
            ? "admin"
            : "user";

        // Auto-heal profile in public.profiles table if missing or incomplete
        if (adminDb && (!profile || !profile.full_name || !profile.target_role)) {
          await adminDb.from("profiles").upsert(
            {
              id: userId,
              full_name: resolvedName,
              target_role: resolvedTargetRole,
              role: resolvedRole,
            },
            { onConflict: "id" }
          );
        }

        authenticatedUser = {
          id: userId,
          email: cleanEmail,
          fullName: resolvedName,
          targetRole: resolvedTargetRole,
          role: resolvedRole,
        };
      }
    } catch (err) {
      console.warn("Supabase Auth signInWithPassword attempt warning:", err);
    }

    if (!authenticatedUser) {
      return NextResponse.json(
        { error: "Invalid email or password. Please check your credentials or create a new account." },
        { status: 401 }
      );
    }

    const sessionUserData = {
      id: authenticatedUser.id,
      email: authenticatedUser.email,
      full_name: authenticatedUser.fullName,
      target_role: authenticatedUser.targetRole,
      role: authenticatedUser.role,
      is_admin: authenticatedUser.role === "admin",
      is_mock: false,
      user_metadata: {
        full_name: authenticatedUser.fullName,
        target_role: authenticatedUser.targetRole,
        role: authenticatedUser.role,
      },
    };

    const encodedSession = encodeURIComponent(JSON.stringify(sessionUserData));

    const response = NextResponse.json({
      success: true,
      message: "Login successful.",
      user: authenticatedUser,
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: encodedSession,
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    response.cookies.set({
      name: SESSION_SIG_COOKIE_NAME,
      value: signSessionValue(encodedSession),
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    // Clear any stale mock session cookie so real admin/student accounts are never treated as mock sessions
    response.cookies.set({
      name: MOCK_AUTH_COOKIE,
      value: "",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (err: any) {
    console.error("Login API error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to log in. Please try again." },
      { status: 500 }
    );
  }
}
