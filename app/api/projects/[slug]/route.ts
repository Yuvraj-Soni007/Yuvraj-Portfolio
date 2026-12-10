import { NextResponse } from "next/server";
import { getProjectBySlug } from "@/lib/db/portfolio";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return NextResponse.json(
      { success: false, message: "Project not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: project });
}
