import { NextResponse } from "next/server";
import { getPublishedAchievements } from "@/lib/db/portfolio";

export async function GET() {
  const achievements = await getPublishedAchievements();
  return NextResponse.json({ success: true, data: achievements });
}
