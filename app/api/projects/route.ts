import { NextResponse } from "next/server";
import { getPublishedProjects } from "@/lib/db/portfolio";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const featuredOnly = searchParams.get("featured") === "true";

  const projects = await getPublishedProjects();
  const filtered = featuredOnly
    ? projects.filter((p: { featured?: boolean }) => Boolean(p.featured))
    : projects;

  return NextResponse.json({ success: true, data: filtered });
}
