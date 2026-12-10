import { NextResponse } from "next/server";
import { getAdminContext, parseJsonBody, validateRecordId } from "@/lib/admin-crud";
import { projectUpdateSchema } from "@/lib/validations/portfolio";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { id } = await context.params;
  const idErr = validateRecordId(id);
  if (idErr) return idErr;
  const { data: payload, errorResponse: parseErr } = await parseJsonBody(
    request,
    projectUpdateSchema
  );
  if (parseErr || !payload) return parseErr!;

  const { technologies, ...projectFields } = payload;

  const { data: updated, error } = await supabase
    .from("projects")
    .update(projectFields)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { success: false, message: error?.message || "Project update failed." },
      { status: 400 }
    );
  }

  if (technologies) {
    await supabase.from("project_technologies").delete().eq("project_id", id);
    for (const techName of technologies) {
      const { data: tech } = await supabase
        .from("technologies")
        .upsert({ name: techName }, { onConflict: "name" })
        .select("id")
        .single();
      if (tech?.id) {
        await supabase
          .from("project_technologies")
          .upsert({ project_id: id, technology_id: tech.id });
      }
    }
  }

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { id } = await context.params;
  const idErr = validateRecordId(id);
  if (idErr) return idErr;

  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
