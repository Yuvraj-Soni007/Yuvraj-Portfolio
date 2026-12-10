"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Shield, Cpu, Zap, Star, Layout, Users, Calendar, Lightbulb, Sparkles } from "lucide-react";
import type { AchievementItem } from "@/lib/db/portfolio";

const MILESTONE_THEMES = [
  { icon: Star, color: "text-[#21D4FD]", bgColor: "bg-[#21D4FD]/10", borderColor: "border-[#21D4FD]/25" },
  { icon: Cpu, color: "text-[#8B5CF6]", bgColor: "bg-[#8B5CF6]/10", borderColor: "border-[#8B5CF6]/25" },
  { icon: Zap, color: "text-[#268BFF]", bgColor: "bg-[#268BFF]/10", borderColor: "border-[#268BFF]/25" },
  { icon: Shield, color: "text-[#21D4FD]", bgColor: "bg-[#21D4FD]/10", borderColor: "border-[#21D4FD]/25" },
  { icon: Trophy, color: "text-[#8B5CF6]", bgColor: "bg-[#8B5CF6]/10", borderColor: "border-[#8B5CF6]/25" },
  { icon: Layout, color: "text-[#268BFF]", bgColor: "bg-[#268BFF]/10", borderColor: "border-[#268BFF]/25" },
];

const LEADERSHIP_ACHIEVEMENT = {
  role: "Floor Student Representative (FSR)",
  scope: "Hostel Block Floor • Student Leadership",
  tenure: "Academic Year 2026–2027",
  summary:
    "Elected/appointed student representative for the hostel block floor during Academic Year 2026–2027, acting as the primary bridge between floor residents, the Faculty in Residence (FR), and the Hostel Committee.",
  highlights: [
    "Conducted regular coordination and review meetings with the Faculty in Residence (FR) and the Hostel Committee to represent resident feedback and resolve floor-level operational matters.",
    "Planned, organized, and managed floor and hostel-wide student events, coordinating schedules, logistics, and resident participation end-to-end.",
    "Contributed new innovative ideas and student-centric initiatives to enhance community engagement, residential collaboration, and floor life.",
    "Collaborated across peer representatives and faculty coordinators to foster an inclusive, well-managed hostel environment."
  ]
} as const;

const ACHIEVEMENTS_DATA = [
  {
    title: "94% Accuracy on 35,887 Facial Images",
    subtitle: "MobileNetV3 Real-Time 30 FPS Pipeline",
    description:
      "Trained MobileNetV3 across 7 emotion classes, reducing model training time by 25% while delivering real-time facial expression detection at 30 FPS.",
    icon: Star,
    color: "text-[#21D4FD]",
    bgColor: "bg-[#21D4FD]/10",
    borderColor: "border-[#21D4FD]/25"
  },
  {
    title: "40% Boost in Resume Keyword Alignment",
    subtitle: "ResumeAI LLM & ATS Matching Engine",
    description:
      "Evaluates candidate fit across 15+ metrics using Large Language Models, semantic job-description matching, and ATS scoring.",
    icon: Cpu,
    color: "text-[#8B5CF6]",
    bgColor: "bg-[#8B5CF6]/10",
    borderColor: "border-[#8B5CF6]/25"
  },
  {
    title: "100+ Volunteers & 8+ Cached REST APIs",
    subtitle: "Queens Of Change Foundation",
    description:
      "Developed cross-platform mobile features enabling 100+ community volunteers to discover and register for outreach programs with full offline functionality.",
    icon: Zap,
    color: "text-[#268BFF]",
    bgColor: "bg-[#268BFF]/10",
    borderColor: "border-[#268BFF]/25"
  },
  {
    title: "30% Faster Developer Handoff",
    subtitle: "Zetheta Algorithms Private Limited",
    description:
      "Designed an adaptive real-time risk monitoring dashboard with 15+ interactive wireframes and a reusable Figma component library.",
    icon: Shield,
    color: "text-[#21D4FD]",
    bgColor: "bg-[#21D4FD]/10",
    borderColor: "border-[#21D4FD]/25"
  },
  {
    title: "7.93 B.Tech CGPA (AI/ML)",
    subtitle: "Vellore Institute of Technology, Bhopal",
    description:
      "Maintained a strong 7.93 CGPA in Computer Science and Engineering (AI/ML) alongside graph theory and full-stack engineering credentials.",
    icon: Trophy,
    color: "text-[#8B5CF6]",
    bgColor: "bg-[#8B5CF6]/10",
    borderColor: "border-[#8B5CF6]/25"
  },
  {
    title: "Appraisal Letter & Letter of Recommendation",
    subtitle: "Shwetansh Welfare And Educational Trust",
    description:
      "Produced 25+ digital posters and multi-channel campaign creatives, earning an official Appraisal Letter and Letter of Recommendation for leadership.",
    icon: Layout,
    color: "text-[#268BFF]",
    bgColor: "bg-[#268BFF]/10",
    borderColor: "border-[#268BFF]/25"
  }
];

export default function Achievements({ initialAchievements }: { initialAchievements?: AchievementItem[] }) {
  const shouldReduceMotion = useReducedMotion();
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLElement>({ threshold: 0.08 });

  const featuredRecord = initialAchievements?.find((a) => a.is_featured);
  const featured = featuredRecord
    ? {
        role: featuredRecord.title,
        scope: featuredRecord.subtitle || featuredRecord.organization,
        tenure: featuredRecord.tenure || "Academic Year 2026–2027",
        summary: featuredRecord.description,
        highlights:
          featuredRecord.highlights.length > 0
            ? featuredRecord.highlights
            : [...LEADERSHIP_ACHIEVEMENT.highlights],
      }
    : LEADERSHIP_ACHIEVEMENT;

  const dbMilestones = initialAchievements?.filter((a) => !a.is_featured) ?? [];
  const milestones =
    dbMilestones.length > 0
      ? dbMilestones.map((m, idx) => ({
          title: m.title,
          subtitle: m.subtitle || m.organization,
          description: m.description,
          ...MILESTONE_THEMES[idx % MILESTONE_THEMES.length],
        }))
      : ACHIEVEMENTS_DATA;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 18 },
    visible: { opacity: 1, y: 0, transition: { duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" as const } }
  };

  return (
    <section id="achievements" className="py-24 bg-[#050509] border-b border-[#191930]" ref={containerRef}>
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-14 text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
            05_milestones
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
            Achievements &amp; Leadership
          </h2>
          <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto" />
        </div>

        <motion.div
          variants={containerVariants}
          initial={shouldReduceMotion ? "visible" : "hidden"}
          animate={isIntersecting || shouldReduceMotion ? "visible" : "hidden"}
          className="space-y-8"
        >
          {/* Featured Leadership Achievement: Floor Student Representative (FSR) */}
          <motion.div variants={itemVariants}>
            <Card className="bg-[#0B0B18] border border-[#8B5CF6]/35 rounded-2xl p-6 md:p-8 shadow-[0_0_32px_rgba(139,92,246,0.08)] hover:border-[#21D4FD]/45 transition-all duration-300">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="space-y-4 lg:max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#21D4FD]/35 bg-[#21D4FD]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#21D4FD]">
                      <Users size={11} /> Campus Leadership
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A78BFA]">
                      <Calendar size={11} /> Tenure: {featured.tenure}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg md:text-xl font-extrabold tracking-tight text-[#F5F5FF] font-sans">
                      {featured.role}
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#268BFF] mt-1">
                      {featured.scope}
                    </p>
                  </div>

                  <p className="text-xs md:text-sm text-[#A1A1B5] leading-relaxed font-sans">
                    {featured.summary}
                  </p>

                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    {featured.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-[#191930] bg-[#050509]/80 p-3.5 text-xs text-[#A1A1B5] leading-relaxed font-sans"
                      >
                        <Sparkles size={13} className="text-[#21D4FD] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quick Role Pillars */}
                <div className="lg:w-72 shrink-0 rounded-xl border border-[#191930] bg-[#050509]/90 p-5 space-y-4">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#8B5CF6] border-b border-[#191930] pb-2.5">
                    Key Responsibilities
                  </div>
                  <div className="space-y-3 font-mono text-[10px] text-[#E2E2F5]">
                    <div className="flex items-start gap-2.5">
                      <Users size={13} className="text-[#21D4FD] shrink-0 mt-0.5" />
                      <span>Meetings with Faculty in Residence (FR) &amp; Hostel Committee</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Calendar size={13} className="text-[#268BFF] shrink-0 mt-0.5" />
                      <span>Planning, Organizing &amp; Managing Floor Events</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Lightbulb size={13} className="text-[#8B5CF6] shrink-0 mt-0.5" />
                      <span>Contributing New Innovative Ideas &amp; Initiatives</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Technical & Academic Milestones Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {milestones.map((ach, idx) => {
              const Icon = ach.icon;
              return (
                <motion.div variants={itemVariants} key={idx}>
                  <Card className={`h-full bg-[#0B0B18] border ${ach.borderColor} rounded-[20px] shadow-sm hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 overflow-hidden`}>
                    <CardContent className="p-6 flex flex-col justify-between h-full gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className={`h-9 w-9 rounded-lg ${ach.bgColor} ${ach.color} flex items-center justify-center shrink-0`}>
                            <Icon size={16} />
                          </div>
                          <div>
                            <p className="text-[10px] font-mono text-[#A1A1B5] uppercase tracking-wider">
                              {ach.subtitle}
                            </p>
                            <h3 className="text-xs font-bold text-[#F5F5FF] uppercase tracking-wide mt-0.5">
                              {ach.title}
                            </h3>
                          </div>
                        </div>
                        <p className="text-xs text-[#A1A1B5] font-sans leading-relaxed">
                          {ach.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
