import { NextResponse } from "next/server";
import { getVisibleSkills } from "@/lib/db/portfolio";

export async function GET() {
  const skills = await getVisibleSkills();
  return NextResponse.json({ success: true, data: skills });
}
