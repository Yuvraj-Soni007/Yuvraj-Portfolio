import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/env";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status")?.toLowerCase();
  const parsedLimit = parseInt(searchParams.get("limit") || "50", 10);
  const limit = Number.isNaN(parsedLimit) ? 50 : Math.min(Math.max(parsedLimit, 1), 100);

  const supabase = isSupabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : auth.mode === "supabase"
    ? await createSupabaseServerClient()
    : null;

  if (!supabase) {
    return NextResponse.json(
      { success: false, message: "Supabase database is not configured." },
      { status: 503 }
    );
  }

  let query = supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (statusParam && ["unread", "read", "replied", "archived"].includes(statusParam)) {
    query = query.eq("status", statusParam);
  }

  const { data, error } = await query;
  if (error) {
    console.error("[admin/messages] GET failed:", error.message);
    return NextResponse.json({ success: false, message: "Failed to load messages." }, { status: 500 });
  }

  return NextResponse.json({ success: true, backend: "supabase", data: data ?? [] });
}
