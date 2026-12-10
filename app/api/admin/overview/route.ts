import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-crud";

export async function GET(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  try {
    const [
      projectsRes,
      skillsRes,
      educationRes,
      experienceRes,
      achievementsRes,
      certificatesRes,
      unreadRes,
      analyticsRes,
    ] = await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase.from("skills").select("id", { count: "exact", head: true }),
      supabase.from("education").select("id", { count: "exact", head: true }),
      supabase.from("experience").select("id", { count: "exact", head: true }),
      supabase.from("achievements").select("id", { count: "exact", head: true }),
      supabase.from("certificates").select("id", { count: "exact", head: true }),
      supabase
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .eq("status", "unread"),
      supabase
        .from("page_analytics")
        .select("path, views, last_viewed_at")
        .order("views", { ascending: false })
        .limit(10),
    ]);

    return NextResponse.json({
      success: true,
      counts: {
        projects: projectsRes.count ?? 0,
        skills: skillsRes.count ?? 0,
        education: educationRes.count ?? 0,
        experience: experienceRes.count ?? 0,
        achievements: achievementsRes.count ?? 0,
        certificates: certificatesRes.count ?? 0,
        unreadMessages: unreadRes.count ?? 0,
      },
      analytics: analyticsRes.data ?? [],
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to load overview metrics." },
      { status: 500 }
    );
  }
}
