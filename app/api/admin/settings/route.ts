import { NextResponse } from "next/server";
import { getAdminContext, parseJsonBody } from "@/lib/admin-crud";
import { siteSettingSchema } from "@/lib/validations/portfolio";

export async function GET(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .order("setting_key", { ascending: true });

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data: data ?? [] });
}

export async function PUT(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { data: payload, errorResponse: parseErr } = await parseJsonBody(
    request,
    siteSettingSchema
  );
  if (parseErr || !payload) return parseErr!;

  const { data, error } = await supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "setting_key" })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, data });
}
