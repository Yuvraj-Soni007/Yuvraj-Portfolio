import { NextResponse } from "next/server";
import {
  getAdminApiKey,
  getAllowedAdminEmails,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/env";
import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase/server";
import { getEmailConfigStatus } from "@/lib/email";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const supabaseAdminConfigured = isSupabaseAdminConfigured();
  let supabaseConnected = false;
  let supabaseError: string | null = null;

  if (supabaseAdminConfigured) {
    try {
      const admin = createSupabaseAdminClient();
      if (admin) {
        const { error } = await admin.from("profiles").select("id").limit(1);
        if (error) {
          supabaseError = "Database connection check failed";
        } else {
          supabaseConnected = true;
        }
      }
    } catch {
      supabaseError = "Supabase admin query failed";
    }
  } else if (supabaseConfigured) {
    try {
      const client = createSupabasePublicClient();
      if (client) {
        const { error } = await client.from("profiles").select("id").limit(1);
        if (error) {
          supabaseError = "Database connection check failed";
        } else {
          supabaseConnected = true;
        }
      }
    } catch {
      supabaseError = "Supabase public query failed";
    }
  }

  const emailStatus = getEmailConfigStatus();

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    supabase: {
      configured: supabaseConfigured,
      adminConfigured: supabaseAdminConfigured,
      connected: supabaseConnected,
      error: supabaseError,
    },
    database: {
      configured: supabaseConfigured,
      connected: supabaseConnected,
      error: supabaseError,
    },
    email: {
      configured: emailStatus.configured,
      resendConfigured: emailStatus.resendConfigured,
      smtpConfigured: emailStatus.smtpConfigured,
      receiverEmail: emailStatus.receiverEmail,
    },
    auth: {
      supabaseAuthReady: supabaseConfigured,
      adminKeyConfigured: Boolean(getAdminApiKey()),
      allowedAdminCount: getAllowedAdminEmails().length,
    },
    adminConfigured: Boolean(getAdminApiKey()) || supabaseConfigured,
  });
}
