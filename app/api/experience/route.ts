import { NextResponse } from "next/server";
import { getExperienceList } from "@/lib/db/portfolio";

export async function GET() {
  const experience = await getExperienceList();
  return NextResponse.json({ success: true, data: experience });
}
