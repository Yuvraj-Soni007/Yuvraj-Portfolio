import { NextResponse } from "next/server";
import { getCertificatesList } from "@/lib/db/portfolio";

export async function GET() {
  const certificates = await getCertificatesList();
  return NextResponse.json({ success: true, data: certificates });
}
