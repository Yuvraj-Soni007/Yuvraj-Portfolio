import crypto from "node:crypto";
import { getAdminApiKey, getAllowedAdminEmails, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminAuthResult {
  authorized: boolean;
  status: 200 | 401 | 403;
  mode?: "supabase" | "api-key";
  email?: string;
  message?: string;
}

export function isApiKeyAuthorized(request?: Request): boolean {
  if (!request) return false;
  const configuredKey = getAdminApiKey();
  if (!configuredKey) return false;

  const headerKey =
    request.headers.get("x-admin-key") ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";

  if (!headerKey) return false;

  const expectedBuf = Buffer.from(configuredKey);
  const actualBuf = Buffer.from(headerKey.trim());
  if (expectedBuf.length !== actualBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function isAdminAuthorized(request: Request): boolean {
  return isApiKeyAuthorized(request);
}

export async function requireAdmin(request?: Request): Promise<AdminAuthResult> {
  // 1. Check API key header (optional programmatic access)
  if (isApiKeyAuthorized(request)) {
    return { authorized: true, status: 200, mode: "api-key", email: "api-key-admin" };
  }

  // 2. Check Supabase Auth session + admin email whitelist
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (!error && user?.email) {
          const allowed = getAllowedAdminEmails();
          if (allowed.includes(user.email.toLowerCase())) {
            return {
              authorized: true,
              status: 200,
              mode: "supabase",
              email: user.email,
            };
          }
          return {
            authorized: false,
            status: 403,
            message: "Forbidden: authenticated account is not an authorized administrator.",
          };
        }
      }
    } catch {
      // Fall through to 401
    }
  }

  return {
    authorized: false,
    status: 401,
    message: "Unauthorized: administrator authentication required.",
  };
}
