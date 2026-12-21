import { NextResponse } from "next/server";
import {
  getAdminContext,
  parseJsonBody,
  revalidatePortfolioRoutes,
  syncProjectTechnologies,
} from "@/lib/admin-crud";
import { projectCreateSchema } from "@/lib/validations/portfolio";

export async function GET(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("projects")
    .select("*, project_technologies(technologies(id, name)), project_images(*)")
    .order("display_order", { ascending: true });

  if (error) {
    console.error("[admin/projects] GET failed:", error.message);
    return NextResponse.json({ success: false, message: "Failed to load projects." }, { status: 500 });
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
    console.error("[admin/projects] POST failed:", error?.message);
    return NextResponse.json(
      { success: false, message: "Failed to create project." },
      { status: 400 }
    );
  }

  if (technologies && technologies.length > 0) {
    await syncProjectTechnologies(supabase, project.id, technologies);
  }

  revalidatePortfolioRoutes();
  return NextResponse.json({ success: true, data: project }, { status: 201 });
}
