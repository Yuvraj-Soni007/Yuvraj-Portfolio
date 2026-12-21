import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { parseJsonBody, validateRecordId } from "@/lib/admin-crud";
import { messageStatusSchema } from "@/lib/validations/portfolio";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/env";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const idErr = validateRecordId(id);
  if (idErr) return idErr;

  const { data: payload, errorResponse } = await parseJsonBody(request, messageStatusSchema);
  if (errorResponse || !payload) return errorResponse!;

  const supabase = isSupabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : auth.mode === "supabase"
    ? await createSupabaseServerClient()
    : null;

  if (!supabase) {
    return NextResponse.json({ success: false, message: "Database not configured." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("contact_messages")
    .update({ status: payload.status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    console.error("[admin/messages/[id]] PATCH failed:", error.message);
    return NextResponse.json({ success: false, message: "Failed to update message." }, { status: 400 });
  }
  return NextResponse.json({ success: true, data });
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
  const idErr = validateRecordId(id);
  if (idErr) return idErr;

  const supabase = isSupabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : auth.mode === "supabase"
    ? await createSupabaseServerClient()
    : null;

  if (!supabase) {
    return NextResponse.json({ success: false, message: "Database not configured." }, { status: 503 });
  }

  const { error } = await supabase.from("contact_messages").delete().eq("id", id);
  if (error) {
    console.error("[admin/messages/[id]] DELETE failed:", error.message);
    return NextResponse.json({ success: false, message: "Failed to delete message." }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}
