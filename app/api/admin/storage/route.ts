import crypto from "node:crypto";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-crud";
import {
  ALLOWED_STORAGE_BUCKETS,
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_SIZE_BYTES,
} from "@/lib/validations/portfolio";

function isValidBucket(bucket: string): bucket is (typeof ALLOWED_STORAGE_BUCKETS)[number] {
  return (ALLOWED_STORAGE_BUCKETS as readonly string[]).includes(bucket);
}

function sanitizeFileName(rawName: string): string {
  const ext = path.extname(rawName).toLowerCase().replace(/[^a-z0-9.]/g, "");
  const base = path
    .basename(rawName, path.extname(rawName))
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
  const suffix = crypto.randomBytes(6).toString("hex");
  return `${base || "asset"}-${Date.now()}-${suffix}${ext || ""}`;
}

function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  switch (mimeType) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/pdf":
      return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    default:
      return false;
  }
}

export async function GET(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { searchParams } = new URL(request.url);
  const bucket = searchParams.get("bucket") || "project-images";

  if (!isValidBucket(bucket)) {
    return NextResponse.json({ success: false, message: "Invalid storage bucket." }, { status: 400 });
  }

  const { data, error } = await supabase.storage.from(bucket).list("", {
    limit: 100,
    sortBy: { column: "created_at", order: "desc" },
  });

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  const files = (data ?? [])
    .filter((item) => item.name !== ".emptyFolderPlaceholder")
    .map((item) => {
      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(item.name);
      return {
        name: item.name,
        bucket,
        size: item.metadata?.size ?? null,
        mimeType: item.metadata?.mimetype ?? null,
        createdAt: item.created_at,
        publicUrl: urlData.publicUrl,
      };
    });

  return NextResponse.json({ success: true, data: files });
}

export async function POST(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  try {
    const formData = await request.formData();
    const bucket = String(formData.get("bucket") || "");
    const replacePath = formData.get("replacePath")
      ? String(formData.get("replacePath"))
      : null;
    const file = formData.get("file");

    if (!isValidBucket(bucket)) {
      return NextResponse.json({ success: false, message: "Invalid storage bucket." }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, message: "No file provided." }, { status: 400 });
    }

    const allowedTypes = ALLOWED_UPLOAD_MIME_TYPES[bucket];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: `Unsupported file type '${file.type}'. Allowed: ${allowedTypes.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const maxBytes = MAX_UPLOAD_SIZE_BYTES[bucket];
    if (file.size <= 0 || file.size > maxBytes) {
      return NextResponse.json(
        {
          success: false,
          message: `File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))}MB.`,
        },
        { status: 400 }
      );
    }

    const fileName = sanitizeFileName(file.name);
    const buffer = Buffer.from(await file.arrayBuffer());

    if (!matchesMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: `File signature does not match declared MIME type '${file.type}'.`,
        },
        { status: 400 }
      );
    }

    const { error: uploadErr } = await supabase.storage
      .from(bucket)
      .upload(fileName, buffer, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json({ success: false, message: uploadErr.message }, { status: 400 });
    }

    // Clean up replaced file if requested and safe single-segment path
    if (replacePath && !replacePath.includes("..") && !replacePath.includes("/") && !replacePath.includes("\\")) {
      await supabase.storage.from(bucket).remove([replacePath]);
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);

    return NextResponse.json(
      {
        success: true,
        data: {
          bucket,
          path: fileName,
          publicUrl: urlData.publicUrl,
          size: file.size,
          mimeType: file.type,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to process file upload." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { errorResponse, supabase } = await getAdminContext(request);
  if (errorResponse || !supabase) return errorResponse!;

  const { searchParams } = new URL(request.url);
  const bucket = searchParams.get("bucket") || "";
  const filePath = searchParams.get("path") || "";

  if (!isValidBucket(bucket)) {
    return NextResponse.json({ success: false, message: "Invalid storage bucket." }, { status: 400 });
  }

  if (!filePath || filePath.includes("..") || filePath.includes("/") || filePath.includes("\\")) {
    return NextResponse.json({ success: false, message: "Invalid file path." }, { status: 400 });
  }

  const { error } = await supabase.storage.from(bucket).remove([filePath]);
  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
