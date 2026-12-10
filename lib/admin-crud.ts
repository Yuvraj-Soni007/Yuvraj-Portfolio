import { NextResponse } from "next/server";
import { z, ZodSchema } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const uuidSchema = z.string().uuid("Invalid record ID.");

export function validateRecordId(id: string): NextResponse | null {
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { success: false, message: "Invalid record ID." },
      { status: 400 }
    );
  }
  return null;
}

export async function getAdminContext(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return {
      errorResponse: NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      ),
      supabase: null,
      auth,
    };
  }

  let supabase = createSupabaseAdminClient();
  if (!supabase && auth.mode === "supabase") {
    supabase = await createSupabaseServerClient();
  }

  if (!supabase) {
    return {
      errorResponse: NextResponse.json(
        {
          success: false,
          message:
            "Supabase Admin client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
        },
        { status: 503 }
      ),
      supabase: null,
      auth,
    };
  }

  return { errorResponse: null, supabase, auth };
}

export async function parseJsonBody<T>(
  request: Request,
  schema: ZodSchema<T>
): Promise<{ data?: T; errorResponse?: NextResponse }> {
  try {
    const raw = await request.json();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return {
        errorResponse: NextResponse.json(
          {
            success: false,
            message: "Validation failed.",
            errors: parsed.error.flatten().fieldErrors,
          },
          { status: 400 }
        ),
      };
    }
    return { data: parsed.data };
  } catch {
    return {
      errorResponse: NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      ),
    };
  }
}

export function createCollectionHandlers<T extends Record<string, unknown>>(
  table: string,
  createSchema: ZodSchema<T>,
  orderByColumn = "display_order"
) {
  return {
    GET: async (request: Request) => {
      const { errorResponse, supabase } = await getAdminContext(request);
      if (errorResponse || !supabase) return errorResponse!;

      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order(orderByColumn, { ascending: true });

      if (error) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, data: data ?? [] });
    },
    POST: async (request: Request) => {
      const { errorResponse, supabase } = await getAdminContext(request);
      if (errorResponse || !supabase) return errorResponse!;

      const { data: payload, errorResponse: parseErr } = await parseJsonBody(
        request,
        createSchema
      );
      if (parseErr || !payload) return parseErr!;

      const insertValues: Record<string, unknown> = { ...payload };
      const { data, error } = await supabase.from(table).insert(insertValues).select("*").single();
      if (error) {
        return NextResponse.json({ success: false, message: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data }, { status: 201 });
    },
  };
}

export function createItemHandlers<T extends Record<string, unknown>>(
  table: string,
  updateSchema: ZodSchema<T>
) {
  return {
    PATCH: async (request: Request, context: { params: Promise<{ id: string }> }) => {
      const { errorResponse, supabase } = await getAdminContext(request);
      if (errorResponse || !supabase) return errorResponse!;

      const { id } = await context.params;
      const idErr = validateRecordId(id);
      if (idErr) return idErr;

      const { data: payload, errorResponse: parseErr } = await parseJsonBody(
        request,
        updateSchema
      );
      if (parseErr || !payload) return parseErr!;

      const updateValues: Record<string, unknown> = { ...payload };
      const { data, error } = await supabase
        .from(table)
        .update(updateValues)
        .eq("id", id)
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ success: false, message: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    },
    DELETE: async (request: Request, context: { params: Promise<{ id: string }> }) => {
      const { errorResponse, supabase } = await getAdminContext(request);
      if (errorResponse || !supabase) return errorResponse!;

      const { id } = await context.params;
      const idErr = validateRecordId(id);
      if (idErr) return idErr;

      const { error } = await supabase.from(table).delete().eq("id", id);

      if (error) {
        return NextResponse.json({ success: false, message: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    },
  };
}
