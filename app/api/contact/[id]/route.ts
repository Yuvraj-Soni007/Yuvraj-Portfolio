import { NextResponse } from "next/server";
import { z } from "zod";
import { ContactStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured, isSupabaseAdminConfigured } from "@/lib/env";
import { requireAdmin } from "@/lib/admin-auth";
import { validateRecordId } from "@/lib/admin-crud";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const updateSchema = z.object({
  status: z.enum(["unread", "read", "replied", "archived", "NEW", "READ", "REPLIED", "ARCHIVED"]),
});

function normalizeSupabaseStatus(status: string): "unread" | "read" | "replied" | "archived" {
  const lower = status.toLowerCase();
  if (lower === "new") return "unread";
  if (lower === "read" || lower === "replied" || lower === "archived") return lower;
  return "unread";
}

function normalizePrismaStatus(status: string): ContactStatus {
  const upper = status.toUpperCase();
  if (upper === "UNREAD" || upper === "NEW") return ContactStatus.NEW;
  if (upper === "READ") return ContactStatus.READ;
  if (upper === "REPLIED") return ContactStatus.REPLIED;
  return ContactStatus.ARCHIVED;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const { status } = updateSchema.parse(body);

    const supaClient = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : auth.mode === "supabase"
      ? await createSupabaseServerClient()
      : null;

    if (supaClient) {
      const idErr = validateRecordId(id);
      if (idErr) return idErr;

      const { data, error } = await supaClient
        .from("contact_messages")
        .update({ status: normalizeSupabaseStatus(status) })
        .eq("id", id)
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ success: false, message: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    }

    if (isDatabaseConfigured()) {
      const updated = await prisma.contact.update({
        where: { id },
        data: { status: normalizePrismaStatus(status) },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json(
      { success: false, message: "Database is not configured." },
      { status: 503 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, errors: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Contact record not found or update failed." },
      { status: 404 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  try {
    const { id } = await context.params;

    const supaClient = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : auth.mode === "supabase"
      ? await createSupabaseServerClient()
      : null;

    if (supaClient) {
      const idErr = validateRecordId(id);
      if (idErr) return idErr;

      const { error } = await supaClient.from("contact_messages").delete().eq("id", id);
      if (error) {
        return NextResponse.json({ success: false, message: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (isDatabaseConfigured()) {
      await prisma.contact.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, message: "Database is not configured." },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Contact record not found." },
      { status: 404 }
    );
  }
}
