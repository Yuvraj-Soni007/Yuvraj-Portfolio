"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, School, Calendar, Award } from "lucide-react";
import type { EducationItem } from "@/lib/db/portfolio";

const DEFAULT_EDUCATION_UI = [
  {
    id: "edu-1",
    institution: "Vellore Institute of Technology, Bhopal",
    degree: "B.Tech in Computer Science and Engineering",
    specialization: "Artificial Intelligence & Machine Learning",
    period: "2023 – 2027",
    grade: "CGPA: 7.93",
    highlights: [
      "Specialization in AI/ML with focus on Deep Learning, Computer Vision, and NLP",
      "Built scalable full-stack, mobile, and AI engineering projects",
      "Active problem solver on LeetCode and participant in algorithmic camps"
    ]
  },
  {
    id: "edu-2",
    institution: "Dayanand Sr. Sec. School, Nathusari Chopta",
    degree: "CBSE (Class XII)",
    specialization: "Science Stream",
    period: "2022 – 2023",
    grade: "63.6%",
    highlights: []
  },
  {
    id: "edu-3",
    institution: "Dayanand Sr. Sec. School, Nathusari Chopta",
    degree: "CBSE (Class X)",
    specialization: "General Studies",
    period: "2020 – 2021",
    grade: "65.8%",
    highlights: []
  }
];

const EDUCATION_THEMES = [
  { icon: GraduationCap, color: "text-[#8B5CF6]", borderColor: "border-[#8B5CF6]/30", bgColor: "bg-[#8B5CF6]/10" },
  { icon: School, color: "text-[#268BFF]", borderColor: "border-[#268BFF]/30", bgColor: "bg-[#268BFF]/10" },
  { icon: School, color: "text-[#21D4FD]", borderColor: "border-[#21D4FD]/30", bgColor: "bg-[#21D4FD]/10" },
];

export default function Education({ initialEducation }: { initialEducation?: EducationItem[] }) {
  const shouldReduceMotion = useReducedMotion();
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLElement>({ threshold: 0.1 });
  const records = initialEducation && initialEducation.length > 0 ? initialEducation : DEFAULT_EDUCATION_UI;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: shouldReduceMotion ? 0 : 0.16 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: shouldReduceMotion ? 0 : -18 },
    visible: { opacity: 1, x: 0, transition: { duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" as const } }
  };

  return (
    <section id="education" className="py-24 bg-[#0B0B18] border-y border-[#191930]" ref={containerRef}>
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-14 text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">02_education</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">Education</h2>
          <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto" />
        </div>

        <motion.div
          variants={containerVariants}
          initial={shouldReduceMotion ? "visible" : "hidden"}
          animate={isIntersecting || shouldReduceMotion ? "visible" : "hidden"}
          className="relative border-l-2 border-[#191930] ml-2 md:ml-8 space-y-10"
        >
          {records.map((edu, index) => {
            const theme = EDUCATION_THEMES[index % EDUCATION_THEMES.length];
            const Icon = theme.icon;
            return (
              <motion.div variants={itemVariants} key={edu.id || index} className="relative pl-5 md:pl-12 group">
                {/* Timeline dot */}
                <div className={`absolute -left-[13px] md:-left-[21px] top-2 flex h-6 w-6 md:h-10 md:w-10 items-center justify-center rounded-full border md:border-2 ${theme.borderColor} bg-bg-card dark:bg-zinc-950 ${theme.color} group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                  <Icon className="h-3.5 w-3.5 md:h-4 md:w-4" />
                </div>

                <Card className="bg-bg-card border border-border-primary rounded-[20px] shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300 overflow-hidden">
                  <CardContent className="p-6">
                    {/* Period badge */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
                      <div>
                        <h3 className="text-sm font-bold text-text-secondary dark:text-zinc-100 uppercase tracking-wider">{edu.degree}</h3>
                        {edu.specialization && (
                          <p className="text-xs text-brand-primary dark:text-purple-400 font-semibold mt-0.5">{edu.specialization}</p>
                        )}
                        <p className="text-[10px] font-mono text-text-muted mt-1">{edu.institution}</p>
                      </div>
                      <div className="flex items-center gap-3 self-start md:self-center">
                        <span className="flex items-center gap-1.5 font-mono text-[9px] text-brand-primary dark:text-zinc-400 uppercase bg-brand-light dark:bg-zinc-900 border border-brand-accent-light dark:border-zinc-800/80 px-2 py-0.5 rounded-md">
                          <Calendar size={10} /> {edu.period}
                        </span>
                        {edu.grade && (
                          <span className={`flex items-center gap-1.5 font-mono text-[9px] uppercase ${theme.bgColor} border ${theme.borderColor} px-2 py-0.5 rounded-md ${theme.color} font-bold`}>
                            <Award size={10} /> {edu.grade}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Highlights */}
                    {edu.highlights.length > 0 && (
                      <div className="space-y-1.5 pt-4 border-t border-divider dark:border-zinc-900/60">
                        {edu.highlights.map((highlight, hIdx) => (
                          <div key={hIdx} className="flex items-start gap-2 text-xs text-text-body dark:text-zinc-400 leading-relaxed font-sans">
                            <span className="text-brand-primary mt-1">•</span>
                            <span>{highlight}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
