"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Database,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
  Trophy,
  Upload,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AdminTab =
  | "overview"
  | "projects"
  | "skills"
  | "education"
  | "experience"
  | "achievements"
  | "certificates"
  | "messages"
  | "profile"
  | "media";

interface HealthResponse {
  supabase?: { configured: boolean; adminConfigured: boolean; connected: boolean; error: string | null };
  database: { configured: boolean; connected: boolean; error: string | null };
  email: { configured: boolean; resendConfigured: boolean; smtpConfigured: boolean; receiverEmail: string };
  auth?: { supabaseAuthReady: boolean; adminKeyConfigured: boolean };
}

interface OverviewResponse {
  counts: {
    projects: number;
    skills: number;
    education: number;
    experience: number;
    achievements: number;
    certificates: number;
    unreadMessages: number;
  };
  analytics: Array<{ path: string; views: number; last_viewed_at: string }>;
}

const TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "achievements", label: "Achievements", icon: Trophy },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "profile", label: "Profile", icon: Settings },
  { id: "media", label: "Media", icon: ImageIcon },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [authChecking, setAuthChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string>("");
  const [storedApiKey, setStoredApiKey] = useState<string>("");

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [statusNotice, setStatusNotice] = useState<string>("");

  // Collection state
  const [projects, setProjects] = useState<Array<Record<string, unknown>>>([]);
  const [skills, setSkills] = useState<Array<Record<string, unknown>>>([]);
  const [education, setEducation] = useState<Array<Record<string, unknown>>>([]);
  const [experience, setExperience] = useState<Array<Record<string, unknown>>>([]);
  const [achievements, setAchievements] = useState<Array<Record<string, unknown>>>([]);
  const [certificates, setCertificates] = useState<Array<Record<string, unknown>>>([]);
  const [messages, setMessages] = useState<Array<Record<string, unknown>>>([]);
  const [profile, setProfile] = useState<Record<string, string>>({});
  const [mediaBucket, setMediaBucket] = useState<string>("project-images");
  const [mediaFiles, setMediaFiles] = useState<Array<Record<string, unknown>>>([]);

  // Quick-add form states
  const [newSkill, setNewSkill] = useState({ name: "", category: "Frontend Development" });
  const [newProject, setNewProject] = useState({
    title: "",
    slug: "",
    category: "Full Stack",
    short_description: "",
    detailed_description: "",
    technologies: "",
  });
  const [newAchievement, setNewAchievement] = useState({
    title: "",
    organization: "",
    category: "Campus Leadership",
    tenure: "",
    description: "",
  });
  const [newCertificate, setNewCertificate] = useState({
    title: "",
    issuing_organization: "",
    issue_date: "2026",
    category: "AI & Cloud",
    summary: "",
  });

  const authHeaders = useCallback((): Record<string, string> => {
    return storedApiKey ? { "x-admin-key": storedApiKey } : {};
  }, [storedApiKey]);

  const fetchTab = useCallback(
    async (tab: AdminTab) => {
      setStatusNotice("");
      const headers = authHeaders();
      try {
        if (tab === "overview") {
          const [hRes, oRes] = await Promise.all([
            fetch("/api/health"),
            fetch("/api/admin/overview", { headers }),
          ]);
          if (hRes.ok) setHealth(await hRes.json());
          if (oRes.ok) setOverview(await oRes.json());
        } else if (tab === "projects") {
          const res = await fetch("/api/admin/projects", { headers });
          if (res.ok) setProjects((await res.json()).data || []);
        } else if (tab === "skills") {
          const res = await fetch("/api/admin/skills", { headers });
          if (res.ok) setSkills((await res.json()).data || []);
        } else if (tab === "education") {
          const res = await fetch("/api/admin/education", { headers });
          if (res.ok) setEducation((await res.json()).data || []);
        } else if (tab === "experience") {
          const res = await fetch("/api/admin/experience", { headers });
          if (res.ok) setExperience((await res.json()).data || []);
        } else if (tab === "achievements") {
          const res = await fetch("/api/admin/achievements", { headers });
          if (res.ok) setAchievements((await res.json()).data || []);
        } else if (tab === "certificates") {
          const res = await fetch("/api/admin/certificates", { headers });
          if (res.ok) setCertificates((await res.json()).data || []);
        } else if (tab === "messages") {
          const res = await fetch("/api/admin/messages", { headers });
          if (res.ok) setMessages((await res.json()).data || []);
        } else if (tab === "profile") {
          const res = await fetch("/api/admin/profile", { headers });
          if (res.ok) {
            const p = (await res.json()).data;
            if (p) setProfile(p);
          }
        } else if (tab === "media") {
          const res = await fetch(`/api/admin/storage?bucket=${mediaBucket}`, { headers });
          if (res.ok) setMediaFiles((await res.json()).data || []);
        }
      } catch {
        setStatusNotice("Request failed. Check Supabase configuration in /api/health.");
      }
    },
    [authHeaders, mediaBucket]
  );

  useEffect(() => {
    const key = typeof window !== "undefined" ? sessionStorage.getItem("portfolio_admin_key") || "" : "";
    setStoredApiKey(key);

    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((h) => h && setHealth(h))
      .catch(() => {});

    fetch("/api/admin/session", { headers: key ? { "x-admin-key": key } : {} })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setAuthorized(true);
          setAdminEmail(data.email || "Admin");
        } else {
          setAuthorized(false);
        }
      })
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    if (authorized) {
      fetchTab(activeTab);
    }
  }, [authorized, activeTab, fetchTab]);

  const handleLogout = async () => {
    sessionStorage.removeItem("portfolio_admin_key");
    await fetch("/api/admin/session", { method: "DELETE" });
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if public Supabase env is unconfigured
    }
    router.push("/admin/login");
  };

  const handleDeleteRecord = async (endpoint: string, tab: AdminTab) => {
    const res = await fetch(endpoint, { method: "DELETE", headers: authHeaders() });
    if (res.ok) {
      setStatusNotice("Record deleted.");
      fetchTab(tab);
    } else {
      setStatusNotice((await res.json().catch(() => ({}))).message || "Delete failed.");
    }
  };

  const handleToggleProjectFlag = async (id: string, field: "published" | "featured", current: boolean) => {
    const res = await fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ [field]: !current }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      fetchTab("projects");
    } else {
      setStatusNotice(json.message || "Failed to update project.");
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({
        ...newProject,
        technologies: newProject.technologies
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setNewProject({ title: "", slug: "", category: "Full Stack", short_description: "", detailed_description: "", technologies: "" });
      setStatusNotice("Project created.");
      fetchTab("projects");
    } else {
      setStatusNotice(json.message || "Failed to create project.");
    }
  };

  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(newSkill),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setNewSkill({ name: "", category: "Frontend Development" });
      setStatusNotice("Skill added.");
      fetchTab("skills");
    } else {
      setStatusNotice(json.message || "Failed to add skill.");
    }
  };

  const handleCreateAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(newAchievement),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setNewAchievement({ title: "", organization: "", category: "Campus Leadership", tenure: "", description: "" });
      setStatusNotice("Achievement created.");
      fetchTab("achievements");
    } else {
      setStatusNotice(json.message || "Failed to create achievement.");
    }
  };

  const handleCreateCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(newCertificate),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setNewCertificate({ title: "", issuing_organization: "", issue_date: "2026", category: "AI & Cloud", summary: "" });
      setStatusNotice("Certificate added.");
      fetchTab("certificates");
    } else {
      setStatusNotice(json.message || "Failed to add certificate.");
    }
  };

  const handleMessageStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ status }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setStatusNotice(`Message marked ${status}.`);
      fetchTab("messages");
    } else {
      setStatusNotice(json.message || "Failed to update message status.");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(profile),
    });
    const json = await res.json().catch(() => ({}));
    setStatusNotice(res.ok ? "Profile updated." : json.message || "Profile update failed.");
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("bucket", mediaBucket);
    formData.append("file", file);

    const res = await fetch("/api/admin/storage", {
      method: "POST",
      headers: authHeaders(),
      body: formData,
    });
    const json = await res.json().catch(() => ({}));
    setStatusNotice(res.ok ? `Uploaded: ${json.data?.path}` : json.message || "Upload failed.");
    if (res.ok) fetchTab("media");
  };

  if (authChecking) {
    return (
      <main className="min-h-screen bg-[#050509] text-[#A1A1B5] flex items-center justify-center font-mono text-xs">
        Verifying administrator session...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen bg-[#050509] text-[#F5F5FF] px-6 py-16">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="flex items-center justify-between border-b border-[#191930] pb-6">
            <div>
              <Link href="/" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A1A1B5] hover:text-[#21D4FD]">
                <ArrowLeft size={14} /> Back to Portfolio
              </Link>
              <h1 className="text-2xl font-extrabold mt-2">Backend &amp; Admin Console</h1>
            </div>
            <Button variant="premium" asChild>
              <Link href="/admin/login">Sign In to Admin CMS</Link>
            </Button>
          </div>

          {health && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-5 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#A1A1B5]">
                  <span className="flex items-center gap-1.5"><Database size={12} className="text-[#8B5CF6]" /> PostgreSQL</span>
                  <span className={health.database.connected ? "text-[#21D4FD]" : "text-amber-400"}>
                    {health.database.connected ? "Connected" : "Unconfigured"}
                  </span>
                </div>
                <p className="text-xs text-[#A1A1B5]">
                  {health.database.connected ? "Supabase/PostgreSQL active." : "Apply supabase/migrations SQL & set env vars."}
                </p>
              </div>
              <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-5 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#A1A1B5]">
                  <span className="flex items-center gap-1.5"><Mail size={12} className="text-[#268BFF]" /> Email</span>
                  <span className={health.email.configured ? "text-[#21D4FD]" : "text-amber-400"}>
                    {health.email.configured ? "Ready" : "Unconfigured"}
                  </span>
                </div>
                <p className="text-xs text-[#A1A1B5]">Receiver: {health.email.receiverEmail}</p>
              </div>
              <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-5 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#A1A1B5]">
                  <span className="flex items-center gap-1.5"><Shield size={12} className="text-[#21D4FD]" /> Auth</span>
                  <span className="text-amber-400">Sign In Required</span>
                </div>
                <p className="text-xs text-[#A1A1B5]">Protected by Supabase Auth &amp; ADMIN_API_KEY.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050509] text-[#F5F5FF] pb-24">
      <div className="mx-auto max-w-7xl px-6 pt-8 space-y-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#191930] pb-6">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A1A1B5] hover:text-[#21D4FD] mb-1">
              <ArrowLeft size={13} /> Portfolio Frontend
            </Link>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Portfolio CMS &amp; Backend Console</h1>
            <p className="text-xs font-mono text-[#A1A1B5] mt-1">Signed in as: {adminEmail}</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => fetchTab(activeTab)} className="cursor-pointer">
              <RefreshCw size={13} className="mr-1.5" /> Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout} className="cursor-pointer">
              <LogOut size={13} className="mr-1.5" /> Sign Out
            </Button>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-mono text-[10px] uppercase tracking-wider border cursor-pointer transition-colors ${
                  activeTab === t.id
                    ? "bg-[#8B5CF6] border-[#8B5CF6] text-white"
                    : "bg-[#0B0B18] border-[#191930] text-[#A1A1B5] hover:text-white"
                }`}
              >
                <Icon size={12} /> {t.label}
              </button>
            );
          })}
        </nav>

        {statusNotice && (
          <div className="rounded-xl border border-[#268BFF]/40 bg-[#0B0B18] px-4 py-3 text-xs font-mono text-[#21D4FD]">
            {statusNotice}
          </div>
        )}

        {/* 1. OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {health && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-5 space-y-2">
                  <div className="flex justify-between font-mono text-[10px] uppercase text-[#A1A1B5]">
                    <span>Supabase / PostgreSQL</span>
                    {health.database.connected ? (
                      <span className="text-[#21D4FD] flex items-center gap-1"><CheckCircle2 size={12} /> Connected</span>
                    ) : (
                      <span className="text-amber-400 flex items-center gap-1"><AlertTriangle size={12} /> Offline</span>
                    )}
                  </div>
                  <p className="text-xs text-[#A1A1B5]">{health.database.error || "Database healthy."}</p>
                </div>
                <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-5 space-y-2">
                  <div className="flex justify-between font-mono text-[10px] uppercase text-[#A1A1B5]">
                    <span>Resend / SMTP Email</span>
                    <span className={health.email.configured ? "text-[#21D4FD]" : "text-amber-400"}>
                      {health.email.configured ? "Ready" : "Unconfigured"}
                    </span>
                  </div>
                  <p className="text-xs text-[#A1A1B5]">Receiver: {health.email.receiverEmail}</p>
                </div>
                <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-5 space-y-2">
                  <div className="flex justify-between font-mono text-[10px] uppercase text-[#A1A1B5]">
                    <span>Unread Contact Messages</span>
                    <span className="text-[#8B5CF6] font-bold">{overview?.counts.unreadMessages ?? 0}</span>
                  </div>
                  <p className="text-xs text-[#A1A1B5]">Manage inquiries in the Messages tab.</p>
                </div>
              </div>
            )}

            {overview && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  ["Projects", overview.counts.projects],
                  ["Skills", overview.counts.skills],
                  ["Education", overview.counts.education],
                  ["Experience", overview.counts.experience],
                  ["Achievements", overview.counts.achievements],
                  ["Certificates", overview.counts.certificates],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4">
                    <div className="font-mono text-[10px] uppercase text-[#A1A1B5]">{label}</div>
                    <div className="text-2xl font-bold font-mono text-[#21D4FD] mt-1">{val}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. PROJECTS */}
        {activeTab === "projects" && (
          <div className="space-y-6">
            <form onSubmit={handleCreateProject} className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-4">
              <h2 className="text-sm font-bold font-mono uppercase text-[#8B5CF6] flex items-center gap-1.5">
                <Plus size={14} /> Add New Project
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input placeholder="Project title" required value={newProject.title} onChange={(e) => setNewProject({ ...newProject, title: e.target.value })} className="bg-[#050509] border-[#191930]" />
                <Input placeholder="Slug (e.g. my-project)" required value={newProject.slug} onChange={(e) => setNewProject({ ...newProject, slug: e.target.value })} className="bg-[#050509] border-[#191930]" />
                <Input placeholder="Technologies (comma-separated)" value={newProject.technologies} onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })} className="bg-[#050509] border-[#191930]" />
              </div>
              <Input placeholder="Short description" required value={newProject.short_description} onChange={(e) => setNewProject({ ...newProject, short_description: e.target.value })} className="bg-[#050509] border-[#191930]" />
              <Textarea placeholder="Detailed description" required value={newProject.detailed_description} onChange={(e) => setNewProject({ ...newProject, detailed_description: e.target.value })} className="bg-[#050509] border-[#191930]" />
              <Button type="submit" variant="premium" className="cursor-pointer">Create Project</Button>
            </form>

            <div className="space-y-3">
              {projects.map((p) => (
                <div key={String(p.id)} className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold">{String(p.title)}</div>
                    <div className="text-xs font-mono text-[#A1A1B5]">/{String(p.slug)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="cursor-pointer" onClick={() => handleToggleProjectFlag(String(p.id), "published", Boolean(p.published))}>
                      {p.published ? "Published" : "Draft"}
                    </Button>
                    <Button size="sm" variant="outline" className="cursor-pointer" onClick={() => handleToggleProjectFlag(String(p.id), "featured", Boolean(p.featured))}>
                      {p.featured ? "Featured" : "Standard"}
                    </Button>
                    <Button size="sm" variant="outline" className="cursor-pointer text-red-400" onClick={() => handleDeleteRecord(`/api/admin/projects/${p.id}`, "projects")}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. SKILLS */}
        {activeTab === "skills" && (
          <div className="space-y-6">
            <form onSubmit={handleCreateSkill} className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 flex flex-wrap gap-3">
              <Input placeholder="Skill name" required value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} className="bg-[#050509] border-[#191930] max-w-xs" />
              <Input placeholder="Category" required value={newSkill.category} onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })} className="bg-[#050509] border-[#191930] max-w-xs" />
              <Button type="submit" variant="premium" className="cursor-pointer">Add Skill</Button>
            </form>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {skills.map((s) => (
                <div key={String(s.id)} className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold">{String(s.name)}</div>
                    <div className="text-[10px] font-mono text-[#A1A1B5]">{String(s.category)}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteRecord(`/api/admin/skills/${s.id}`, "skills")} className="text-[#A1A1B5] hover:text-red-400 cursor-pointer">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. EDUCATION & 5. EXPERIENCE */}
        {activeTab === "education" && (
          <div className="space-y-3">
            {education.map((edu) => (
              <div key={String(edu.id)} className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4 flex justify-between items-center">
                <div>
                  <div className="text-sm font-bold">{String(edu.degree)} — {String(edu.institution)}</div>
                  <div className="text-xs font-mono text-[#A1A1B5]">{String(edu.start_year)}–{String(edu.end_year || "Present")} • {String(edu.grade || "")}</div>
                </div>
                <button type="button" onClick={() => handleDeleteRecord(`/api/admin/education/${edu.id}`, "education")} className="text-[#A1A1B5] hover:text-red-400 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "experience" && (
          <div className="space-y-3">
            {experience.map((exp) => (
              <div key={String(exp.id)} className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4 flex justify-between items-center">
                <div>
                  <div className="text-sm font-bold">{String(exp.role)} — {String(exp.organization)}</div>
                  <div className="text-xs font-mono text-[#A1A1B5]">{String(exp.period_label || exp.start_date)} • {String(exp.location || "")}</div>
                </div>
                <button type="button" onClick={() => handleDeleteRecord(`/api/admin/experience/${exp.id}`, "experience")} className="text-[#A1A1B5] hover:text-red-400 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}

        {/* 6. ACHIEVEMENTS */}
        {activeTab === "achievements" && (
          <div className="space-y-6">
            <form onSubmit={handleCreateAchievement} className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input placeholder="Title" required value={newAchievement.title} onChange={(e) => setNewAchievement({ ...newAchievement, title: e.target.value })} className="bg-[#050509] border-[#191930]" />
                <Input placeholder="Organization" required value={newAchievement.organization} onChange={(e) => setNewAchievement({ ...newAchievement, organization: e.target.value })} className="bg-[#050509] border-[#191930]" />
                <Input placeholder="Tenure (optional)" value={newAchievement.tenure} onChange={(e) => setNewAchievement({ ...newAchievement, tenure: e.target.value })} className="bg-[#050509] border-[#191930]" />
              </div>
              <Textarea placeholder="Description" required value={newAchievement.description} onChange={(e) => setNewAchievement({ ...newAchievement, description: e.target.value })} className="bg-[#050509] border-[#191930]" />
              <Button type="submit" variant="premium" className="cursor-pointer">Add Achievement</Button>
            </form>
            <div className="space-y-3">
              {achievements.map((a) => (
                <div key={String(a.id)} className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-bold">{String(a.title)}</div>
                    <div className="text-xs text-[#A1A1B5]">{String(a.organization)} {a.tenure ? `• ${String(a.tenure)}` : ""}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteRecord(`/api/admin/achievements/${a.id}`, "achievements")} className="text-[#A1A1B5] hover:text-red-400 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. CERTIFICATES */}
        {activeTab === "certificates" && (
          <div className="space-y-6">
            <form onSubmit={handleCreateCertificate} className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input placeholder="Certificate title" required value={newCertificate.title} onChange={(e) => setNewCertificate({ ...newCertificate, title: e.target.value })} className="bg-[#050509] border-[#191930]" />
                <Input placeholder="Issuing organization" required value={newCertificate.issuing_organization} onChange={(e) => setNewCertificate({ ...newCertificate, issuing_organization: e.target.value })} className="bg-[#050509] border-[#191930]" />
                <Input placeholder="Year (e.g. 2026)" required value={newCertificate.issue_date} onChange={(e) => setNewCertificate({ ...newCertificate, issue_date: e.target.value })} className="bg-[#050509] border-[#191930]" />
              </div>
              <Button type="submit" variant="premium" className="cursor-pointer">Add Certificate</Button>
            </form>
            <div className="space-y-3">
              {certificates.map((c) => (
                <div key={String(c.id)} className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-bold">{String(c.title)}</div>
                    <div className="text-xs font-mono text-[#A1A1B5]">{String(c.issuing_organization)} • {String(c.issue_date)}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteRecord(`/api/admin/certificates/${c.id}`, "certificates")} className="text-[#A1A1B5] hover:text-red-400 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. MESSAGES */}
        {activeTab === "messages" && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-8 text-center font-mono text-xs text-[#A1A1B5]">
                No messages stored yet.
              </div>
            ) : (
              messages.map((m) => (
                <div key={String(m.id)} className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-5 space-y-3">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold">{String(m.subject)}</div>
                      <div className="text-xs font-mono text-[#A1A1B5]">
                        {String(m.sender_name)} &lt;{String(m.sender_email)}&gt; • {new Date(String(m.created_at)).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={String(m.status)}
                        onChange={(e) => handleMessageStatus(String(m.id), e.target.value)}
                        className="rounded-md border border-[#191930] bg-[#050509] px-2 py-1 font-mono text-[10px]"
                      >
                        <option value="unread">unread</option>
                        <option value="read">read</option>
                        <option value="replied">replied</option>
                        <option value="archived">archived</option>
                      </select>
                      <button type="button" onClick={() => handleDeleteRecord(`/api/admin/messages/${m.id}`, "messages")} className="text-[#A1A1B5] hover:text-red-400 cursor-pointer">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs bg-[#050509] border border-[#191930] rounded-xl p-4 whitespace-pre-wrap">
                    {String(m.message)}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* 9. PROFILE SETTINGS */}
        {activeTab === "profile" && (
          <form onSubmit={handleSaveProfile} className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-4 max-w-3xl">
            <h2 className="text-sm font-bold font-mono uppercase text-[#8B5CF6]">Primary Portfolio Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input placeholder="Full Name" value={profile.full_name || ""} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} className="bg-[#050509] border-[#191930]" />
              <Input placeholder="Professional Title" value={profile.professional_title || ""} onChange={(e) => setProfile({ ...profile, professional_title: e.target.value })} className="bg-[#050509] border-[#191930]" />
              <Input placeholder="Email" value={profile.email || ""} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="bg-[#050509] border-[#191930]" />
              <Input placeholder="Location" value={profile.location || ""} onChange={(e) => setProfile({ ...profile, location: e.target.value })} className="bg-[#050509] border-[#191930]" />
              <Input placeholder="Resume URL" value={profile.resume_url || ""} onChange={(e) => setProfile({ ...profile, resume_url: e.target.value })} className="bg-[#050509] border-[#191930]" />
              <Input placeholder="Availability Status" value={profile.availability_status || ""} onChange={(e) => setProfile({ ...profile, availability_status: e.target.value })} className="bg-[#050509] border-[#191930]" />
            </div>
            <Textarea placeholder="Short Bio" value={profile.short_bio || ""} onChange={(e) => setProfile({ ...profile, short_bio: e.target.value })} className="bg-[#050509] border-[#191930]" />
            <Textarea placeholder="Detailed Bio" value={profile.detailed_bio || ""} onChange={(e) => setProfile({ ...profile, detailed_bio: e.target.value })} className="bg-[#050509] border-[#191930]" />
            <Button type="submit" variant="premium" className="cursor-pointer">Save Profile</Button>
          </form>
        )}

        {/* 10. MEDIA STORAGE */}
        {activeTab === "media" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {["project-images", "certificates", "profile-assets", "resume"].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setMediaBucket(b)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-[10px] uppercase border cursor-pointer ${
                      mediaBucket === b ? "bg-[#8B5CF6] border-[#8B5CF6] text-white" : "bg-[#050509] border-[#191930] text-[#A1A1B5]"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 font-mono text-[10px] uppercase text-white cursor-pointer hover:bg-[#7C3AED]">
                <Upload size={13} /> Upload to {mediaBucket}
                <input type="file" className="hidden" onChange={handleUploadFile} />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mediaFiles.map((f) => (
                <div key={String(f.name)} className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{String(f.name)}</div>
                    <a href={String(f.publicUrl)} target="_blank" rel="noopener noreferrer" className="text-[10px] font-mono text-[#21D4FD] hover:underline truncate block">
                      {String(f.publicUrl)}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteRecord(`/api/admin/storage?bucket=${mediaBucket}&path=${encodeURIComponent(String(f.name))}`, "media")}
                    className="text-[#A1A1B5] hover:text-red-400 cursor-pointer shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
