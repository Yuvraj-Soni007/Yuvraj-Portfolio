import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAdminApiKey,
  getAllowedAdminEmails,
  isDatabaseConfigured,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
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
          supabaseError = error.message;
        } else {
          supabaseConnected = true;
        }
      }
    } catch (err) {
      supabaseError = err instanceof Error ? err.message : "Supabase query failed";
    }
  } else if (supabaseConfigured) {
    try {
      const client = await createSupabaseServerClient();
      if (client) {
        const { error } = await client.from("profiles").select("id").limit(1);
        if (error) {
          supabaseError = error.message;
        } else {
          supabaseConnected = true;
        }
      }
    } catch (err) {
      supabaseError = err instanceof Error ? err.message : "Supabase public query failed";
    }
  }

  const dbConfigured = isDatabaseConfigured();
  let dbConnected = false;
  let dbError: string | null = null;

  if (dbConfigured) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbConnected = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Database unreachable";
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
      configured: dbConfigured || supabaseConfigured,
      connected: dbConnected || supabaseConnected,
      error: supabaseError || dbError,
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
