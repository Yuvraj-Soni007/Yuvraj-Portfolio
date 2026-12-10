import { NextResponse } from "next/server";
import { ContactStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured, isSupabaseAdminConfigured } from "@/lib/env";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status")?.toLowerCase();
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 100);

  const supabase = isSupabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : auth.mode === "supabase"
    ? await createSupabaseServerClient()
    : null;

  if (supabase) {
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
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, backend: "supabase", data: data ?? [] });
  }

  if (isDatabaseConfigured()) {
    const mapToPrisma: Record<string, ContactStatus> = {
      unread: ContactStatus.NEW,
      read: ContactStatus.READ,
      replied: ContactStatus.REPLIED,
      archived: ContactStatus.ARCHIVED,
    };
    const prismaStatus = statusParam ? mapToPrisma[statusParam] : undefined;
    const rows = await prisma.contact.findMany({
      where: prismaStatus ? { status: prismaStatus } : undefined,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    const normalized = rows.map((r) => ({
      id: r.id,
      sender_name: r.name,
      sender_email: r.email,
      subject: r.subject,
      message: r.message,
      status: r.status === ContactStatus.NEW ? "unread" : r.status.toLowerCase(),
      email_sent: r.emailSent,
      email_provider: r.emailProvider,
      created_at: r.createdAt.toISOString(),
    }));
    return NextResponse.json({ success: true, backend: "prisma", data: normalized });
  }

  return NextResponse.json(
    { success: false, message: "No database backend configured." },
    { status: 503 }
  );
}
