import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCertificatesList,
  getEducationList,
  getExperienceList,
  getPublicProfile,
  getPublishedAchievements,
  getPublishedProjects,
  getVisibleSkills,
} from "@/lib/db/portfolio";

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.string().optional(),
        content: z.string().max(1000),
      })
    )
    .min(1)
    .max(50),
});

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = chatSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid chat payload." }, { status: 400 });
    }

    const lastMessage =
      parsed.data.messages[parsed.data.messages.length - 1]?.content?.toLowerCase() || "";

    const [profile, skills, projects, education, experience, achievements, certificates] =
      await Promise.all([
        getPublicProfile(),
        getVisibleSkills(),
        getPublishedProjects(),
        getEducationList(),
        getExperienceList(),
        getPublishedAchievements(),
        getCertificatesList(),
      ]);

    const primaryEdu = education[0];
    const flagshipProjects = projects.filter((p) => p.flagship).slice(0, 3);
    const fsr = achievements.find((a) => a.is_featured);

    let reply = `Hello! I'm ${profile.full_name}'s assistant. I can answer questions about his ${primaryEdu?.degree || "B.Tech CSE (AI/ML)"} (${primaryEdu?.grade || "CGPA: 7.93"}), ${experience.length} internships, ${certificates.length} certifications, ${projects.length} engineering projects (${flagshipProjects.map((p) => p.title.split(" — ")[0]).join(", ")}), and campus leadership. Ask away!`;

    if (
      lastMessage.includes("skills") ||
      lastMessage.includes("tech") ||
      lastMessage.includes("stack") ||
      lastMessage.includes("languages")
    ) {
      const byCategory = skills.reduce<Record<string, string[]>>((acc, s) => {
        if (!acc[s.category]) acc[s.category] = [];
        acc[s.category].push(s.name);
        return acc;
      }, {});
      const summary = Object.entries(byCategory)
        .map(([cat, names]) => `${cat}: ${names.join(", ")}`)
        .join(" | ");
      reply = `${profile.full_name}'s verified stack spans ${skills.length} skills — ${summary}.`;
    } else if (
      lastMessage.includes("fsr") ||
      lastMessage.includes("achieve") ||
      lastMessage.includes("leader") ||
      lastMessage.includes("hostel")
    ) {
      reply = fsr
        ? `${fsr.title} (${fsr.tenure || "2026–2027"} at ${fsr.organization}): ${fsr.description}`
        : `${profile.full_name} holds ${achievements.length} recorded engineering and leadership milestones.`;
    } else if (
      lastMessage.includes("experience") ||
      lastMessage.includes("work") ||
      lastMessage.includes("job") ||
      lastMessage.includes("swet") ||
      lastMessage.includes("intern") ||
      lastMessage.includes("zetheta") ||
      lastMessage.includes("queens")
    ) {
      const lines = experience.map(
        (exp, idx) =>
          `${idx + 1}. ${exp.role} at ${exp.company} (${exp.period}${exp.location ? `, ${exp.location}` : ""}): ${exp.achievements[0] || exp.responsibilities[0] || ""}`
      );
      reply = `${profile.full_name} has completed ${experience.length} roles:\n${lines.join("\n")}`;
    } else if (
      lastMessage.includes("contact") ||
      lastMessage.includes("email") ||
      lastMessage.includes("phone") ||
      lastMessage.includes("twitter") ||
      lastMessage.includes("linkedin") ||
      lastMessage.includes("github") ||
      lastMessage.includes("leetcode")
    ) {
      reply = `You can reach ${profile.full_name} via email at ${profile.email}${profile.phone ? `, phone at ${profile.phone}` : ""}, LinkedIn (${profile.linkedin_url}), GitHub (${profile.github_url}), LeetCode (${profile.leetcode_url}), or X (${profile.twitter_url}).`;
    } else if (
      lastMessage.includes("projects") ||
      lastMessage.includes("portfolio") ||
      lastMessage.includes("codeforge") ||
      lastMessage.includes("resumeai") ||
      lastMessage.includes("facial")
    ) {
      const lines = (flagshipProjects.length > 0 ? flagshipProjects : projects.slice(0, 3)).map(
        (p, idx) => `${idx + 1}. ${p.title}: ${p.description}`
      );
      reply = `Flagship builds (${projects.length} total):\n${lines.join("\n")}`;
    } else if (
      lastMessage.includes("education") ||
      lastMessage.includes("college") ||
      lastMessage.includes("vit") ||
      lastMessage.includes("graduation") ||
      lastMessage.includes("cgpa")
    ) {
      reply = primaryEdu
        ? `${profile.full_name} is pursuing a ${primaryEdu.degree}${primaryEdu.specialization ? ` (${primaryEdu.specialization})` : ""} at ${primaryEdu.institution} (${primaryEdu.period}) with ${primaryEdu.grade || "7.93 CGPA"}.`
        : profile.short_bio;
    } else if (
      lastMessage.includes("certif") ||
      lastMessage.includes("course") ||
      lastMessage.includes("licens")
    ) {
      const certList = certificates.map((c) => `${c.title} (${c.organization})`).join(", ");
      reply = `${profile.full_name} holds ${certificates.length} verified certifications: ${certList}.`;
    }

    return NextResponse.json({
      role: "assistant",
      content: reply,
    });
  } catch (error) {
    console.error("Chat API routing exception:", error);
    return NextResponse.json({ error: "Failed to process message." }, { status: 500 });
  }
}
