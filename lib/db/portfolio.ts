import { createSupabasePublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { certificatesData, experienceData, projectsData } from "@/data";
import { technicalArticles } from "@/data/articles";
import { SKILLS_DATA, SOCIAL_LINKS } from "@/constants";
import type { BlogPost, Certificate, Experience, Project } from "@/types";

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  specialization?: string | null;
  location?: string | null;
  period: string;
  grade?: string | null;
  highlights: string[];
}

export interface AchievementItem {
  id: string;
  title: string;
  subtitle?: string | null;
  organization: string;
  category: string;
  tenure?: string | null;
  description: string;
  highlights: string[];
  is_featured: boolean;
  published?: boolean;
}

export interface PublicProfile {
  full_name: string;
  professional_title: string;
  short_bio: string;
  detailed_bio: string;
  location: string;
  email: string;
  phone: string | null;
  profile_image_url: string | null;
  resume_url: string;
  github_url: string;
  linkedin_url: string;
  leetcode_url: string;
  twitter_url: string;
  website_url: string | null;
  availability_status: string;
}

const DEFAULT_PROFILE: PublicProfile = {
  full_name: "Yuvraj Soni",
  professional_title: "Full Stack Web Developer & AI/ML Engineer",
  short_bio:
    "Full Stack Web Developer & B.Tech CSE (AI/ML) undergraduate at VIT Bhopal (CGPA: 7.93), engineering scalable Next.js, React, Node.js, and TypeScript platforms alongside real-time deep learning systems.",
  detailed_bio:
    "Computer Science undergraduate specializing in Artificial Intelligence and Machine Learning at Vellore Institute of Technology, Bhopal, building full-stack platforms, cross-platform mobile apps, and real-time computer vision pipelines.",
  location: "Bhopal, India",
  email: SOCIAL_LINKS.email,
  phone: SOCIAL_LINKS.phone,
  profile_image_url: "/images/yuvraj-profile.jpeg",
  resume_url: "/resume.pdf",
  github_url: SOCIAL_LINKS.github,
  linkedin_url: SOCIAL_LINKS.linkedin,
  leetcode_url: SOCIAL_LINKS.leetcode,
  twitter_url: SOCIAL_LINKS.twitter,
  website_url: null,
  availability_status: "Open To Work",
};

const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: "edu-1",
    institution: "Vellore Institute of Technology, Bhopal",
    degree: "B.Tech in Computer Science and Engineering",
    specialization: "Artificial Intelligence & Machine Learning",
    location: "Bhopal, India",
    period: "2023 – 2027",
    grade: "CGPA: 7.93",
    highlights: [
      "Specialization in AI/ML with focus on Deep Learning, Computer Vision, and NLP",
      "Built scalable full-stack, mobile, and AI engineering projects",
      "Active problem solver on LeetCode and participant in algorithmic camps",
    ],
  },
  {
    id: "edu-2",
    institution: "Dayanand Sr. Sec. School, Nathusari Chopta",
    degree: "CBSE (Class XII)",
    specialization: "Science Stream",
    location: "Nathusari Chopta, India",
    period: "2022 – 2023",
    grade: "63.6%",
    highlights: [],
  },
  {
    id: "edu-3",
    institution: "Dayanand Sr. Sec. School, Nathusari Chopta",
    degree: "CBSE (Class X)",
    specialization: "General Studies",
    location: "Nathusari Chopta, India",
    period: "2020 – 2021",
    grade: "65.8%",
    highlights: [],
  },
];

const DEFAULT_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "ach-fsr",
    title: "Floor Student Representative (FSR)",
    subtitle: "Hostel Block Floor • Campus Governance",
    organization: "VIT Bhopal Hostel Administration",
    category: "Campus Leadership",
    tenure: "Academic Year 2026–2027",
    description:
      "Appointed Floor Student Representative (FSR) for the hostel block floor for Academic Year 2026–2027, serving as the primary operational liaison between floor residents, the Faculty in Residence (FR), and the Hostel Committee.",
    highlights: [
      "Conducted structured review and coordination meetings with the Faculty in Residence (FR) and the Hostel Committee to escalate resident feedback and resolve operational issues.",
      "Planned, organized, and executed floor and hostel-wide student events, owning scheduling, logistics, and resident participation end-to-end.",
      "Introduced student-centric initiatives and innovative community programming to strengthen engagement and day-to-day floor coordination.",
      "Partnered with peer floor representatives and faculty coordinators to maintain an inclusive, accountable residential environment.",
    ],
    is_featured: true,
    published: true,
  },
];

export async function getPublicProfile(): Promise<PublicProfile> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("is_primary", true)
          .maybeSingle();

        if (!error && data) {
          return { ...DEFAULT_PROFILE, ...data };
        }
      }
    } catch (err) {
      console.warn("getPublicProfile fallback:", err);
    }
  }
  return DEFAULT_PROFILE;
}

function mapSupabaseProjectRow(row: Record<string, unknown>): Project {
  const slug = String(row.slug ?? row.id ?? "");
  const fallback = projectsData.find((p) => p.id === slug);

  const joinedTags = Array.isArray(row.project_technologies)
    ? (row.project_technologies as Array<{ technologies?: { name?: string } | null }>)
        .map((pt) => pt?.technologies?.name)
        .filter((name): name is string => Boolean(name))
    : [];

  const screenshots = Array.isArray(row.project_images)
    ? (row.project_images as Array<{ image_url?: string; display_order?: number }>)
        .slice()
        .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
        .map((img) => img.image_url)
        .filter((url): url is string => Boolean(url))
    : undefined;

  const cleanUrl = (value: unknown, fb?: string) => {
    const str = typeof value === "string" ? value.trim() : "";
    if (str && str !== "#") return str;
    return fb && fb !== "#" ? fb : "";
  };

  return {
    id: slug,
    title: String(row.title ?? fallback?.title ?? ""),
    description: String(row.short_description ?? row.detailed_description ?? fallback?.description ?? ""),
    liveUrl: cleanUrl(row.live_demo_url, fallback?.liveUrl),
    githubUrl: cleanUrl(row.github_url, fallback?.githubUrl),
    tags: joinedTags.length > 0 ? joinedTags : fallback?.tags ?? [String(row.category ?? "Project")],
    domainCategory:
      (row.domain_category as Project["domainCategory"] | null) ?? fallback?.domainCategory,
    image: (row.thumbnail_url as string | null) ?? fallback?.image,
    features:
      Array.isArray(row.features) && row.features.length > 0
        ? row.features.map(String)
        : fallback?.features ?? [],
    screenshots: screenshots && screenshots.length > 0 ? screenshots : fallback?.screenshots,
    featured: Boolean(row.featured ?? fallback?.featured ?? false),
    flagship:
      typeof row.flagship === "boolean" ? row.flagship : fallback?.flagship ?? false,
    problemStatement:
      (row.problem_statement as string | null) ?? fallback?.problemStatement,
    architecture: (row.architecture as string | null) ?? fallback?.architecture,
    stackDecisions:
      (row.stack_decisions as string | null) ?? fallback?.stackDecisions,
    challenges: (row.challenges as string | null) ?? fallback?.challenges,
    performance: (row.performance as string | null) ?? fallback?.performance,
    futureImprovements: (row.future_improvements as string | null) ?? fallback?.futureImprovements,
    codeSnippet: (row.code_snippet as string | null) ?? fallback?.codeSnippet,
    timeline: (row.timeline as string | null) ?? fallback?.timeline,
    metrics: Array.isArray(row.metrics) && row.metrics.length > 0 ? (row.metrics as Project["metrics"]) : fallback?.metrics,
    article: (row.article as Project["article"] | null) ?? fallback?.article,
  };
}

export async function getPublishedProjects(): Promise<Project[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("projects")
          .select(
            "*, project_technologies(technologies(name)), project_images(image_url, alt_text, caption, display_order)"
          )
          .eq("published", true)
          .order("display_order", { ascending: true });

        if (!error && data && data.length > 0) {
          return data.map((row) => mapSupabaseProjectRow(row as Record<string, unknown>));
        }
      }
    } catch (err) {
      console.warn("getPublishedProjects fallback:", err);
    }
  }
  return projectsData;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
        let query = supabase
          .from("projects")
          .select(
            "*, project_technologies(technologies(name)), project_images(image_url, alt_text, caption, display_order)"
          )
          .eq("published", true);

        query = isUuid ? query.eq("id", slug) : query.eq("slug", slug);

        const { data, error } = await query.maybeSingle();

        if (!error && data) {
          return mapSupabaseProjectRow(data as Record<string, unknown>);
        }
      }
    } catch (err) {
      console.warn("getProjectBySlug fallback:", err);
    }
  }
  return projectsData.find((p) => p.id === slug) ?? null;
}

export async function getVisibleSkills() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("skills")
          .select("id, name, category, icon_url, display_order")
          .eq("is_visible", true)
          .order("display_order", { ascending: true });

        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch (err) {
      console.warn("getVisibleSkills fallback:", err);
    }
  }
  return SKILLS_DATA.map((s, idx) => ({
    id: `skill-${idx + 1}`,
    name: s.name,
    category: s.category,
    icon_url: null,
    display_order: idx + 1,
  }));
}

export async function getEducationList(): Promise<EducationItem[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("education")
          .select("*")
          .order("display_order", { ascending: true });

        if (!error && data && data.length > 0) {
          return data.map((row) => ({
            id: String(row.id),
            institution: String(row.institution),
            degree: String(row.degree),
            specialization: (row.specialization as string | null) ?? null,
            location: (row.location as string | null) ?? null,
            period: `${row.start_year} – ${row.end_year ?? "Present"}`,
            grade: (row.grade as string | null) ?? null,
            highlights: Array.isArray(row.highlights) ? row.highlights.map(String) : [],
          }));
        }
      }
    } catch (err) {
      console.warn("getEducationList fallback:", err);
    }
  }
  return DEFAULT_EDUCATION;
}

export async function getExperienceList(): Promise<Experience[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("experience")
          .select("*")
          .order("display_order", { ascending: true });

        if (!error && data && data.length > 0) {
          return data.map((row) => {
            const rawType = String(row.employment_type ?? "Internship");
            const type: Experience["type"] =
              rawType === "Full-Time" || rawType === "Freelance" ? rawType : "Internship";
            return {
              id: String(row.id),
              company: String(row.organization),
              role: String(row.role),
              type,
              period: String(row.period_label || `${row.start_date} – ${row.currently_working ? "Present" : row.end_date ?? ""}`),
              location: (row.location as string | null) ?? undefined,
              responsibilities: Array.isArray(row.responsibilities) ? row.responsibilities.map(String) : [],
              achievements: Array.isArray(row.achievements) ? row.achievements.map(String) : [],
            };
          });
        }
      }
    } catch (err) {
      console.warn("getExperienceList fallback:", err);
    }
  }
  return experienceData;
}

export async function getPublishedAchievements(): Promise<AchievementItem[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("achievements")
          .select("*")
          .eq("published", true)
          .order("display_order", { ascending: true });

        if (!error && data && data.length > 0) {
          return data.map((row) => ({
            id: String(row.id),
            title: String(row.title),
            subtitle: (row.subtitle as string | null) ?? null,
            organization: String(row.organization),
            category: String(row.category ?? "Milestone"),
            tenure: (row.tenure as string | null) ?? null,
            description: String(row.description),
            highlights: Array.isArray(row.highlights) ? row.highlights.map(String) : [],
            is_featured: Boolean(row.is_featured),
            published: Boolean(row.published ?? true),
          }));
        }
      }
    } catch (err) {
      console.warn("getPublishedAchievements fallback:", err);
    }
  }
  return DEFAULT_ACHIEVEMENTS;
}

export async function getCertificatesList(): Promise<Certificate[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("certificates")
          .select("*")
          .order("display_order", { ascending: true });

        if (!error && data && data.length > 0) {
          return data.map((row) => ({
            id: String(row.id),
            title: String(row.title),
            organization: String(row.issuing_organization),
            date: String(row.issue_date),
            category: (row.category as string | null) ?? undefined,
            summary: (row.summary as string | null) ?? undefined,
            skills: Array.isArray(row.skills) ? row.skills.map(String) : [],
            imageUrl: (row.certificate_image_url as string | null) ?? undefined,
            credentialUrl: (row.credential_url as string | null) ?? undefined,
          }));
        }
      }
    } catch (err) {
      console.warn("getCertificatesList fallback:", err);
    }
  }
  return certificatesData;
}

function mapSupabaseBlogRow(row: Record<string, unknown>): BlogPost {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? ""),
    slug: String(row.slug ?? ""),
    summary: String(row.summary ?? ""),
    content: String(row.content ?? ""),
    published: Boolean(row.published ?? true),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    readingTime: String(row.reading_time ?? row.readingTime ?? "5 min read"),
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? row.updatedAt ?? new Date().toISOString()),
  };
}

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("*")
          .eq("published", true)
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((row) => mapSupabaseBlogRow(row as Record<string, unknown>));
        }
      }
    } catch (err) {
      console.warn("getPublishedBlogPosts fallback:", err);
    }
  }
  return technicalArticles;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabasePublicClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("*")
          .eq("slug", slug)
          .eq("published", true)
          .maybeSingle();

        if (!error && data) {
          return mapSupabaseBlogRow(data as Record<string, unknown>);
        }
      }
    } catch (err) {
      console.warn("getBlogPostBySlug fallback:", err);
    }
  }
  return technicalArticles.find((p) => p.slug === slug) ?? null;
}
