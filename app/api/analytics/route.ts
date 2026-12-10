import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured, isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-auth";

const trackSchema = z.object({
  path: z.string().trim().min(1).max(200),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { path } = trackSchema.parse(body);

    if (isSupabaseAdminConfigured()) {
      const supabase = createSupabaseAdminClient();
      if (supabase) {
        const { data: existing } = await supabase
          .from("page_analytics")
          .select("id, views")
          .eq("path", path)
          .maybeSingle();

        if (existing) {
          const { data: updated } = await supabase
            .from("page_analytics")
            .update({ views: (existing.views ?? 0) + 1, last_viewed_at: new Date().toISOString() })
            .eq("id", existing.id)
            .select("views")
            .single();
          return NextResponse.json({ ok: true, persisted: true, views: updated?.views ?? existing.views + 1 });
        }

        await supabase
          .from("page_analytics")
          .insert({ path, views: 1, last_viewed_at: new Date().toISOString() });
        return NextResponse.json({ ok: true, persisted: true, views: 1 });
      }
    }

    if (isDatabaseConfigured()) {
      const record = await prisma.analytics.upsert({
        where: { path },
        update: {
          views: { increment: 1 },
          lastViewedAt: new Date(),
        },
        create: {
          path,
          views: 1,
          lastViewedAt: new Date(),
        },
      });
      return NextResponse.json({ ok: true, persisted: true, views: record.views });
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
  }

  if (isDatabaseConfigured()) {
    const rows = await prisma.analytics.findMany({
      orderBy: { views: "desc" },
      take: 50,
    });
    return NextResponse.json({ success: true, data: rows });
  }

  return NextResponse.json(
    { success: false, message: "Database is not configured." },
    { status: 503 }
  );
}
