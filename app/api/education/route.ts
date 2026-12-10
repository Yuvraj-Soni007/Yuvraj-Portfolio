import { NextResponse } from "next/server";
import { getEducationList } from "@/lib/db/portfolio";

export async function GET() {
  const education = await getEducationList();
  return NextResponse.json({ success: true, data: education });
}
