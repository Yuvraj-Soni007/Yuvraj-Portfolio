import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ authenticated: false, message: auth.message }, { status: auth.status });
  }

  return NextResponse.json({
    authenticated: true,
    mode: auth.mode,
    email: auth.email,
  });
}

export async function DELETE() {
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  } catch {
    // Ignore errors during logout cleanup
  }
  return NextResponse.json({ success: true });
}
