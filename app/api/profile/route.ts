import { NextResponse } from "next/server";
import { getPublicProfile } from "@/lib/db/portfolio";

export async function GET() {
  const profile = await getPublicProfile();
  return NextResponse.json({ success: true, data: profile });
}
