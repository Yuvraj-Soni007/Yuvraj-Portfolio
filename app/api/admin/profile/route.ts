import { NextResponse } from "next/server";
import { getAdminContext, parseJsonBody, revalidatePortfolioRoutes } from "@/lib/admin-crud";
import { profileUpdateSchema } from "@/lib/validations/portfolio";

export async function GET(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("is_primary", true)
    .maybeSingle();

  if (error) {
    console.error("[admin/profile] GET failed:", error.message);
    return NextResponse.json({ success: false, message: "Failed to load profile." }, { status: 500 });
  }

  return NextResponse.json({ success: true, data });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { data: payload, errorResponse: parseErr } = await parseJsonBody(
    request,
    profileUpdateSchema
  );
  if (parseErr || !payload) return parseErr!;

  const { data, error } = await supabase
    .from("profiles")
    .upsert({ is_primary: true, ...payload }, { onConflict: "is_primary" })
    .select("*")
    .single();

  if (error) {
    console.error("[admin/profile] PATCH failed:", error.message);
    return NextResponse.json({ success: false, message: "Failed to update profile." }, { status: 400 });
  }

  revalidatePortfolioRoutes();
  return NextResponse.json({ success: true, data });
}
