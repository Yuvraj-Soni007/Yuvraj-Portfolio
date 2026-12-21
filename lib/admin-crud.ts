import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z, ZodSchema } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export function revalidatePortfolioRoutes() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    revalidatePath("/projects/[id]", "page");
    revalidatePath("/blog/[slug]", "page");
  } catch (err) {
    console.warn("Revalidation skipped:", err);
  }
}

type AdminSupabaseClient = NonNullable<
  Awaited<ReturnType<typeof createSupabaseAdminClient>> | Awaited<ReturnType<typeof createSupabaseServerClient>>
>;

/**
 * Synchronizes a project's technologies in a single transactional RPC when deployed,
 * falling back to batched set-based upserts (no N+1 per-tag loop).
 */
export async function syncProjectTechnologies(
  supabase: AdminSupabaseClient,
  projectId: string,
  rawTechnologies: string[]
): Promise<void> {
  const uniqueNames = Array.from(
    new Set(rawTechnologies.map((t) => t.trim()).filter(Boolean))
  );

  const { error: rpcErr } = await supabase.rpc("sync_project_technologies", {
    p_project_id: projectId,
    p_tech_names: uniqueNames,
  });

  if (!rpcErr) return;

  // Fallback for environments where migration 0007 is not applied yet: batched upsert
  if (uniqueNames.length > 0) {
    await supabase
      .from("technologies")
      .upsert(
        uniqueNames.map((name) => ({ name })),
        { onConflict: "name" }
      );
  }

  await supabase.from("project_technologies").delete().eq("project_id", projectId);

  if (uniqueNames.length > 0) {
    const { data: matchedTechs } = await supabase
      .from("technologies")
      .select("id, name")
      .in("name", uniqueNames);

    if (matchedTechs && matchedTechs.length > 0) {
      await supabase
        .from("project_technologies")
        .upsert(
          matchedTechs.map((tech) => ({
            project_id: projectId,
            technology_id: tech.id,
          })),
          { onConflict: "project_id,technology_id" }
        );
    }
  }
}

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
        console.error(`[admin/${table}] GET failed:`, error.message);
        return NextResponse.json({ success: false, message: "Database query failed." }, { status: 500 });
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
        console.error(`[admin/${table}] POST failed:`, error.message);
        return NextResponse.json({ success: false, message: "Failed to create record." }, { status: 400 });
      }
      revalidatePortfolioRoutes();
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
        console.error(`[admin/${table}] PATCH failed:`, error.message);
        return NextResponse.json({ success: false, message: "Failed to update record." }, { status: 400 });
      }
      revalidatePortfolioRoutes();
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
        console.error(`[admin/${table}] DELETE failed:`, error.message);
        return NextResponse.json({ success: false, message: "Failed to delete record." }, { status: 400 });
      }
      revalidatePortfolioRoutes();
      return NextResponse.json({ success: true });
    },
  };
}
