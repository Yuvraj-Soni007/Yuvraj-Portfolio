import { NextResponse } from "next/server";
import { getAdminContext, parseJsonBody } from "@/lib/admin-crud";
import { skillUpdateSchema } from "@/lib/validations/portfolio";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { id } = await context.params;
  const { data: payload, errorResponse: parseErr } = await parseJsonBody(
    request,
    skillUpdateSchema
  );
  if (parseErr || !payload) return parseErr!;

  const { data, error } = await supabase
    .from("skills")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
  return NextResponse.json({ success: true, data });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { id } = await context.params;
  const { error } = await supabase.from("skills").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}
