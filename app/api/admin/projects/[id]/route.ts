import { NextResponse } from "next/server";
import {
  getAdminContext,
  parseJsonBody,
  revalidatePortfolioRoutes,
  syncProjectTechnologies,
  validateRecordId,
} from "@/lib/admin-crud";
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
    console.error("[admin/projects/[id]] PATCH failed:", error?.message);
    return NextResponse.json(
      { success: false, message: "Project update failed." },
      { status: 400 }
    );
  }

  if (technologies) {
    await syncProjectTechnologies(supabase, id, technologies);
  }

  revalidatePortfolioRoutes();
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
    console.error("[admin/projects/[id]] DELETE failed:", error.message);
    return NextResponse.json({ success: false, message: "Project delete failed." }, { status: 400 });
  }

  revalidatePortfolioRoutes();
  return NextResponse.json({ success: true });
}
