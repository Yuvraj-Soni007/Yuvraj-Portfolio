import { NextResponse } from "next/server";
import { getAdminContext, parseJsonBody } from "@/lib/admin-crud";
import { projectCreateSchema } from "@/lib/validations/portfolio";

export async function GET(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("projects")
    .select("*, project_technologies(technologies(id, name)), project_images(*)")
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data: data ?? [] });
}

export async function POST(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { data: payload, errorResponse: parseErr } = await parseJsonBody(
    request,
    projectCreateSchema
  );
  if (parseErr || !payload) return parseErr!;

  const { technologies, ...projectFields } = payload;

  const { data: project, error } = await supabase
    .from("projects")
    .insert(projectFields)
    .select("*")
    .single();

  if (error || !project) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to create project." },
      { status: 400 }
    );
  }

  if (technologies && technologies.length > 0) {
    for (const techName of technologies) {
      const { data: tech } = await supabase
        .from("technologies")
        .upsert({ name: techName }, { onConflict: "name" })
        .select("id")
        .single();
      if (tech?.id) {
        await supabase
          .from("project_technologies")
          .upsert({ project_id: project.id, technology_id: tech.id });
      }
    }
  }

  return NextResponse.json({ success: true, data: project }, { status: 201 });
}
