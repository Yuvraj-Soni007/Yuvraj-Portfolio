const PLACEHOLDER_MARKERS = [
  "username:password",
  "your-email@example.com",
  "your-email-password",
  "smtp.example.com",
  "re_123456789",
  "your-api-key",
  "your-project-id",
  "your-project-ref",
  "your-supabase-anon-key",
  "your-supabase-service-role-key",
  "ghp_your_personal_access_token",
  "change-me-admin-key",
];

export function isConfiguredValue(value?: string | null): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_MARKERS.some((marker) => trimmed.includes(marker));
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return isConfiguredValue(url) && (url.startsWith("postgresql://") || url.startsWith("postgres://"));
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return (
    isConfiguredValue(url) &&
    isConfiguredValue(anonKey) &&
    url.startsWith("https://")
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return isSupabaseConfigured() && isConfiguredValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || "soniyuvi0987@gmail.com";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function getContactReceiverEmail(): string {
  if (isConfiguredValue(process.env.CONTACT_RECEIVER_EMAIL)) {
    return process.env.CONTACT_RECEIVER_EMAIL.trim();
  }
  if (isConfiguredValue(process.env.EMAIL_USER)) {
    return process.env.EMAIL_USER.trim();
  }
  return "soniyuvi0987@gmail.com";
}

export function getAdminApiKey(): string | null {
  return isConfiguredValue(process.env.ADMIN_API_KEY) ? process.env.ADMIN_API_KEY.trim() : null;
}
