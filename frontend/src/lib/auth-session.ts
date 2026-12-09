import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { createSupabaseServerClient } from "./supabase-server";
import { getSupabaseAdminClient } from "./admin-auth";
import { safeParseMockUser, MockUser, SHOWCASE_USERS } from "./mock-auth";

export const SESSION_COOKIE_NAME = "cc_session";
export const SESSION_SIG_COOKIE_NAME = "cc_auth_sig";

export interface AuthSessionUser {
  id: string;
  email: string;
  fullName: string;
  targetRole: string;
  role: "user" | "admin";
}

function getSessionSecret(): string {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SESSION_SECRET ||
    "preppilot-local-fallback-secret"
  );
}

/**
 * Computes an HMAC-SHA256 signature for an encoded session payload.
 */
export function signSessionValue(encodedValue: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedValue)
    .digest("hex");
}

/**
 * Verifies an HMAC-SHA256 signature in constant time.
 */
export function verifySessionSignature(encodedValue: string, signature?: string): boolean {
  if (!encodedValue || !signature) return false;
  const expected = signSessionValue(encodedValue);
  if (expected.length !== signature.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}

const SHOWCASE_IDS = new Set(Object.values(SHOWCASE_USERS).map((u) => u.id));

/**
 * Extracts and verifies the authenticated user from Supabase Auth SSR or signed session cookies.
 * Queries Supabase PostgreSQL public.profiles table as single source of truth.
 */
export async function getAuthenticatedUser(
  req?: NextRequest
): Promise<AuthSessionUser | null> {
  try {
    const cookieStore = await cookies();

    // 1. Prefer verified Supabase Auth SSR session
    let targetUserId: string | null = null;
    let fallbackEmail = "";
    let parsedFromCookie: MockUser | null = null;

    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && user.id) {
        targetUserId = user.id;
        fallbackEmail = user.email || "";
      }
    } catch {
      // Supabase SSR client read failure ignored
    }

    // 2. Check cryptographically signed cc_session cookie
    const ccCookie = req
      ? req.cookies.get(SESSION_COOKIE_NAME)?.value
      : cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const ccSig = req
      ? req.cookies.get(SESSION_SIG_COOKIE_NAME)?.value
      : cookieStore.get(SESSION_SIG_COOKIE_NAME)?.value;

    if (ccCookie && verifySessionSignature(ccCookie, ccSig)) {
      const parsed = safeParseMockUser(ccCookie);
      if (parsed?.id) {
        parsedFromCookie = parsed;
        if (!targetUserId) {
          targetUserId = parsed.id;
          fallbackEmail = parsed.email || "";
        }
      }
    }

    // 3. Allow explicit showcase mock session ONLY for known showcase demo IDs (never real users)
    const mockCookie = req
      ? req.cookies.get("mock_user_session")?.value
      : cookieStore.get("mock_user_session")?.value;
    const mockParsed = safeParseMockUser(mockCookie);
    if (mockParsed?.id && mockParsed.is_mock && SHOWCASE_IDS.has(mockParsed.id)) {
      if (!parsedFromCookie) {
        parsedFromCookie = mockParsed;
      }
      if (!targetUserId) {
        targetUserId = mockParsed.id;
        fallbackEmail = mockParsed.email || "";
      }
    }

    // Reject spoofed mockUser IDs returned via createSupabaseServerClient if neither real JWT nor signed cookie nor showcase ID
    if (targetUserId && !parsedFromCookie && !ccSig && mockParsed && !SHOWCASE_IDS.has(targetUserId)) {
      targetUserId = null;
    }

    if (!targetUserId) {
      return null;
    }

    // 4. Fetch authoritative user profile from Supabase PostgreSQL public.profiles table
    const adminDb = getSupabaseAdminClient();
    if (adminDb && !SHOWCASE_IDS.has(targetUserId)) {
      const { data: profile } = await adminDb
        .from("profiles")
        .select("id, full_name, target_role, role, created_at")
        .eq("id", targetUserId)
        .single();

      if (profile) {
        const resolvedName =
          (profile.full_name && profile.full_name !== "Candidate" ? profile.full_name : null) ||
          parsedFromCookie?.full_name ||
          parsedFromCookie?.user_metadata?.full_name ||
          (parsedFromCookie as any)?.fullName ||
          profile.full_name ||
          "Candidate";

        const resolvedTargetRole =
          profile.target_role ||
          parsedFromCookie?.target_role ||
          parsedFromCookie?.user_metadata?.target_role ||
          "";

        return {
          id: profile.id,
          email: fallbackEmail || `${profile.id.substring(0, 8)}@preppilot.ai`,
          fullName: resolvedName,
          targetRole: resolvedTargetRole,
          role: profile.role === "admin" ? "admin" : "user",
        };
      }
    }

    // 5. Fallback for verified cookie or showcase user when DB is unavailable
    if (parsedFromCookie && parsedFromCookie.id) {
      const resolvedName =
        parsedFromCookie.full_name ||
        parsedFromCookie.user_metadata?.full_name ||
        (parsedFromCookie as any).fullName ||
        (parsedFromCookie as any).name ||
        "Candidate";

      return {
        id: parsedFromCookie.id,
        email: parsedFromCookie.email || "user@example.com",
        fullName: resolvedName,
        targetRole: parsedFromCookie.target_role || parsedFromCookie.user_metadata?.target_role || "",
        role: parsedFromCookie.role === "admin" && !parsedFromCookie.is_mock ? "admin" : "user",
      };
    }

    return null;
  } catch (error) {
    console.error("Error getting authenticated user:", error);
    return null;
  }
}
