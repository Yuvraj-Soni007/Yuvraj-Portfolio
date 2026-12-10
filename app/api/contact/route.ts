import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ContactStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendContactNotificationEmail } from "@/lib/email";
import { isDatabaseConfigured, isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireAdmin } from "@/lib/admin-auth";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Invalid email address").max(150),
  subject: z.string().trim().min(4, "Subject must be at least 4 characters").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
  website: z.string().optional(),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = contactSchema.parse(body);

    // Honeypot anti-spam trap
    if (validatedData.website && validatedData.website.trim().length > 0) {
      return NextResponse.json(
        { success: true, message: "Message received.", delivered: { email: false, database: false } },
        { status: 200 }
      );
    }

    const clientIp = getClientIp(request);
    const rate = checkRateLimit(`contact:${clientIp}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many requests. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const ipHash =
      clientIp !== "unknown"
        ? crypto.createHash("sha256").update(clientIp).digest("hex").slice(0, 16)
        : null;
    const userAgent = request.headers.get("user-agent")?.slice(0, 250) || null;

    let savedContactId: string | undefined;
    let savedToDb = false;
    let dbBackend: "supabase" | "prisma" | "none" = "none";

    // 1. Store independently in Supabase PostgreSQL (preferred) or Prisma
    if (isSupabaseAdminConfigured()) {
      try {
        const supabaseAdmin = createSupabaseAdminClient();
        if (supabaseAdmin) {
          const { data: inserted, error } = await supabaseAdmin
            .from("contact_messages")
            .insert({
              sender_name: validatedData.name,
              sender_email: validatedData.email,
              subject: validatedData.subject,
              message: validatedData.message,
              status: "unread",
              ip_hash: ipHash,
              user_agent: userAgent,
            })
            .select("id")
            .single();

          if (!error && inserted?.id) {
            savedContactId = inserted.id;
            savedToDb = true;
            dbBackend = "supabase";
          }
        }
      } catch (supaErr) {
        console.warn("Supabase contact_messages insert failed:", supaErr);
      }
    } else if (isSupabaseConfigured()) {
      try {
        const supabase = await createSupabaseServerClient();
        if (supabase) {
          const { error } = await supabase.from("contact_messages").insert({
            sender_name: validatedData.name,
            sender_email: validatedData.email,
            subject: validatedData.subject,
            message: validatedData.message,
            status: "unread",
            email_sent: false,
            ip_hash: ipHash,
            user_agent: userAgent,
          });
          if (!error) {
            savedToDb = true;
            dbBackend = "supabase";
          }
        }
      } catch (supaAnonErr) {
        console.warn("Supabase anon contact_messages insert failed:", supaAnonErr);
      }
    }

    if (!savedToDb && isDatabaseConfigured()) {
      try {
        const created = await prisma.contact.create({
          data: {
            name: validatedData.name,
            email: validatedData.email,
            subject: validatedData.subject,
            message: validatedData.message,
            ipHash,
            userAgent,
          },
        });
        savedContactId = created.id;
        savedToDb = true;
        dbBackend = "prisma";
      } catch (dbError) {
        console.warn("Prisma contact insert failed:", dbError);
      }
    }

    // 2. Dispatch email notification independently (never loses DB message if email fails)
    const emailResult = await sendContactNotificationEmail({
      name: validatedData.name,
      email: validatedData.email,
      subject: validatedData.subject,
      message: validatedData.message,
      contactId: savedContactId,
    });

    if (savedToDb && savedContactId) {
      if (dbBackend === "supabase") {
        const supabaseAdmin = createSupabaseAdminClient();
        if (supabaseAdmin) {
          await supabaseAdmin
            .from("contact_messages")
            .update({
              email_sent: emailResult.success,
              email_provider: emailResult.provider,
              email_error: emailResult.error || null,
            })
            .eq("id", savedContactId);
        }
      } else if (dbBackend === "prisma") {
        await prisma.contact
          .update({
            where: { id: savedContactId },
            data: {
              emailSent: emailResult.success,
              emailProvider: emailResult.provider,
              emailError: emailResult.error || null,
            },
          })
          .catch(() => {});
      }
    }

    if (!emailResult.success && !savedToDb) {
      return NextResponse.json(
        {
          success: false,
          code: "DELIVERY_UNCONFIGURED",
          message:
            "Email & database delivery are not configured yet on this server. Please email soniyuvi0987@gmail.com directly.",
          delivered: { email: false, database: false, provider: emailResult.provider },
        },
        { status: 503 }
      );
    }

    if (!emailResult.success) {
      console.warn(
        `Contact message saved to ${dbBackend} inbox, but email notification did not send (${emailResult.provider}):`,
        emailResult.error
      );
    }

    const message = emailResult.success
      ? "Message dispatched successfully! I'll reply to your email soon."
      : "Message received! Thank you for reaching out — I'll get back to you soon.";

    return NextResponse.json(
      {
        success: true,
        message,
        delivered: {
          email: emailResult.success,
          database: savedToDb,
          dbBackend,
          provider: emailResult.provider,
        },
        contactId: savedContactId ?? null,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Validation failed.", errors: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    console.error("Contact API routing exception:", error);
    return NextResponse.json(
      { success: false, message: "An internal server error occurred." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status")?.toLowerCase();
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 100);

  if (isSupabaseAdminConfigured()) {
    const supabaseAdmin = createSupabaseAdminClient();
    if (supabaseAdmin) {
      let query = supabaseAdmin
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (statusParam && ["unread", "read", "replied", "archived"].includes(statusParam)) {
        query = query.eq("status", statusParam);
      }

      const { data, error } = await query;
      if (!error) {
        return NextResponse.json({ success: true, backend: "supabase", data: data ?? [] });
      }
    }
  }

  if (isDatabaseConfigured()) {
    const validStatuses = new Set<string>(Object.values(ContactStatus));
    const upper = statusParam?.toUpperCase();
    const where =
      upper && validStatuses.has(upper) ? { status: upper as ContactStatus } : undefined;

    const contacts = await prisma.contact.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return NextResponse.json({ success: true, backend: "prisma", data: contacts });
  }

  return NextResponse.json(
    { success: false, message: "Database is not configured." },
    { status: 503 }
  );
}
