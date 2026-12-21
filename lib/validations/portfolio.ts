import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || v === "#" || v.startsWith("/") || /^https?:\/\//i.test(v),
    "Must be a valid http(s) URL, relative path, or #"
  )
  .optional()
  .nullable();

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  professional_title: z.string().trim().min(2).max(160),
  short_bio: z.string().trim().min(10).max(500),
  detailed_bio: z.string().trim().min(20).max(3000),
  location: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(40).optional().nullable(),
  profile_image_url: optionalUrlSchema,
  resume_url: z.string().trim().min(1).max(300),
  github_url: optionalUrlSchema,
  linkedin_url: optionalUrlSchema,
  leetcode_url: optionalUrlSchema,
  twitter_url: optionalUrlSchema,
  website_url: optionalUrlSchema,
  availability_status: z.string().trim().min(2).max(80),
});

export const projectCreateSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  short_description: z.string().trim().min(10).max(500),
  detailed_description: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(60).default("Full Stack"),
  domain_category: z
    .enum(["Full-Stack", "AI & ML", "UI/UX & Frontend"])
    .optional()
    .nullable(),
  thumbnail_url: optionalUrlSchema,
  github_url: optionalUrlSchema,
  live_demo_url: optionalUrlSchema,
  features: z.array(z.string().trim().min(1)).default([]),
  technologies: z.array(z.string().trim().min(1)).default([]),
  problem_statement: z.string().trim().max(2000).optional().nullable(),
  architecture: z.string().trim().max(2000).optional().nullable(),
  stack_decisions: z.string().trim().max(2000).optional().nullable(),
  challenges: z.string().trim().max(2000).optional().nullable(),
  performance: z.string().trim().max(2000).optional().nullable(),
  future_improvements: z.string().trim().max(2000).optional().nullable(),
  code_snippet: z.string().max(4000).optional().nullable(),
  timeline: z.string().trim().max(80).optional().nullable(),
  featured: z.boolean().default(false),
  flagship: z.boolean().default(false),
  published: z.boolean().default(true),
  display_order: z.number().int().min(0).default(0),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const skillCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().min(2).max(80),
  icon_url: optionalUrlSchema,
  display_order: z.number().int().min(0).default(0),
  is_visible: z.boolean().default(true),
});

export const skillUpdateSchema = skillCreateSchema.partial();

export const educationCreateSchema = z.object({
  institution: z.string().trim().min(2).max(160),
  degree: z.string().trim().min(2).max(160),
  specialization: z.string().trim().max(160).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  start_year: z.number().int().min(1990).max(2100),
  end_year: z.number().int().min(1990).max(2100).optional().nullable(),
  grade: z.string().trim().max(40).optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  highlights: z.array(z.string().trim().min(1)).default([]),
  display_order: z.number().int().min(0).default(0),
});

export const educationUpdateSchema = educationCreateSchema.partial();

export const experienceCreateSchema = z.object({
  organization: z.string().trim().min(2).max(160),
  role: z.string().trim().min(2).max(160),
  employment_type: z.string().trim().min(2).max(60).default("Internship"),
  location: z.string().trim().max(120).optional().nullable(),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  end_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format")
    .optional()
    .nullable(),
  currently_working: z.boolean().default(false),
  period_label: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
  responsibilities: z.array(z.string().trim().min(1)).default([]),
  achievements: z.array(z.string().trim().min(1)).default([]),
  display_order: z.number().int().min(0).default(0),
});

export const experienceUpdateSchema = experienceCreateSchema.partial();

export const achievementCreateSchema = z.object({
  title: z.string().trim().min(2).max(180),
  subtitle: z.string().trim().max(180).optional().nullable(),
  organization: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80).default("Milestone"),
  tenure: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().min(5).max(2000),
  highlights: z.array(z.string().trim().min(1)).default([]),
  achievement_date: z.string().trim().max(60).optional().nullable(),
  credential_url: optionalUrlSchema,
  image_url: optionalUrlSchema,
  is_featured: z.boolean().default(false),
  published: z.boolean().default(true),
  display_order: z.number().int().min(0).default(0),
});

export const achievementUpdateSchema = achievementCreateSchema.partial();

export const certificateCreateSchema = z.object({
  title: z.string().trim().min(2).max(180),
  issuing_organization: z.string().trim().min(2).max(160),
  issue_date: z.string().trim().min(2).max(40),
  category: z.string().trim().max(80).optional().nullable(),
  summary: z.string().trim().max(1000).optional().nullable(),
  skills: z.array(z.string().trim().min(1)).default([]),
  credential_id: z.string().trim().max(120).optional().nullable(),
  credential_url: optionalUrlSchema,
  certificate_image_url: optionalUrlSchema,
  display_order: z.number().int().min(0).default(0),
});

export const certificateUpdateSchema = certificateCreateSchema.partial();

export const messageStatusSchema = z.object({
  status: z.enum(["unread", "read", "replied", "archived"]),
});

export const siteSettingSchema = z.object({
  setting_key: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9_]+$/),
  setting_value: z.record(z.string(), z.unknown()),
});

export const ALLOWED_STORAGE_BUCKETS = [
  "project-images",
  "certificates",
  "profile-assets",
  "resume",
] as const;

export const ALLOWED_UPLOAD_MIME_TYPES: Record<string, readonly string[]> = {
  "project-images": ["image/jpeg", "image/png", "image/webp"],
  certificates: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  "profile-assets": ["image/jpeg", "image/png", "image/webp"],
  resume: ["application/pdf"],
};

export const MAX_UPLOAD_SIZE_BYTES: Record<string, number> = {
  "project-images": 5 * 1024 * 1024,
  certificates: 5 * 1024 * 1024,
  "profile-assets": 5 * 1024 * 1024,
  resume: 10 * 1024 * 1024,
};
