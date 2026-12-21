import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-auth";

const trackSchema = z.object({
  path: z.string().trim().min(1).max(200),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { path } = trackSchema.parse(body);

    if (path.startsWith("/admin")) {
      return NextResponse.json({ ok: true, persisted: false });
    }

    if (isSupabaseAdminConfigured()) {
      const supabase = createSupabaseAdminClient();
      if (supabase) {
        // Atomic Postgres RPC prevents lost increments and unique-key race conditions
        const { data: rpcViews, error: rpcError } = await supabase.rpc(
          "increment_page_view",
          { p_path: path }
        );

        if (!rpcError && typeof rpcViews === "number") {
          return NextResponse.json({ ok: true, persisted: true, views: rpcViews });
        }

        // Graceful fallback before migration 0007 is applied
        const { data: existing } = await supabase
          .from("page_analytics")
          .select("id, views")
          .eq("path", path)
          .maybeSingle();

        if (existing) {
          const { data: updated } = await supabase
            .from("page_analytics")
            .update({
              views: (existing.views ?? 0) + 1,
              last_viewed_at: new Date().toISOString(),
            })
            .eq("id", existing.id)
            .select("views")
            .single();
          return NextResponse.json({
            ok: true,
            persisted: true,
            views: updated?.views ?? (existing.views ?? 0) + 1,
          });
        }

        await supabase
          .from("page_analytics")
          .upsert(
            { path, views: 1, last_viewed_at: new Date().toISOString() },
            { onConflict: "path" }
          );
        return NextResponse.json({ ok: true, persisted: true, views: 1 });
      }
    }

    return NextResponse.json({ ok: true, persisted: false });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  const supabase = isSupabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : auth.mode === "supabase"
    ? await createSupabaseServerClient()
    : null;

  if (supabase) {
    const { data, error } = await supabase
      .from("page_analytics")
      .select("*")
      .order("views", { ascending: false })
      .limit(50);

    if (!error) {
      return NextResponse.json({ success: true, data: data ?? [] });
    }
    console.error("[analytics] GET failed:", error.message);
    return NextResponse.json(
      { success: false, message: "Failed to load analytics." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { success: false, message: "Database is not configured." },
    { status: 503 }
  );
}
