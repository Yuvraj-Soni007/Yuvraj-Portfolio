import { NextResponse } from "next/server";
import { ContactStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/admin-auth";
import { parseJsonBody, validateRecordId } from "@/lib/admin-crud";
import { messageStatusSchema } from "@/lib/validations/portfolio";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured, isSupabaseAdminConfigured } from "@/lib/env";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const { data: payload, errorResponse } = await parseJsonBody(request, messageStatusSchema);
  if (errorResponse || !payload) return errorResponse!;

  const supabase = isSupabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : auth.mode === "supabase"
    ? await createSupabaseServerClient()
    : null;

  if (supabase) {
    const idErr = validateRecordId(id);
    if (idErr) return idErr;

    const { data, error } = await supabase
      .from("contact_messages")
      .update({ status: payload.status })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data });
  }

  if (isDatabaseConfigured()) {
    const mapToPrisma: Record<string, ContactStatus> = {
      unread: ContactStatus.NEW,
      read: ContactStatus.READ,
      replied: ContactStatus.REPLIED,
      archived: ContactStatus.ARCHIVED,
    };
    const updated = await prisma.contact.update({
      where: { id },
      data: { status: mapToPrisma[payload.status] },
    });
    return NextResponse.json({ success: true, data: updated });
  }

  return NextResponse.json({ success: false, message: "Database not configured." }, { status: 503 });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;

  const supabase = isSupabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : auth.mode === "supabase"
    ? await createSupabaseServerClient()
    : null;

  if (supabase) {
    const idErr = validateRecordId(id);
    if (idErr) return idErr;

    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  }

  if (isDatabaseConfigured()) {
    await prisma.contact.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false, message: "Database not configured." }, { status: 503 });
}
