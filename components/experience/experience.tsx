"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { experienceData } from "@/data";
import { Briefcase, Calendar, Trophy } from "lucide-react";
import type { Experience as ExperienceItem } from "@/types";

export default function Experience({ initialExperience = experienceData }: { initialExperience?: ExperienceItem[] }) {
  const shouldReduceMotion = useReducedMotion();
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLElement>({ threshold: 0.1 });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: shouldReduceMotion ? 0 : 0.16 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: shouldReduceMotion ? 0 : -18 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" as const }
    }
  };

  return (
    <section id="experience" className="py-24 bg-[#0B0B18] border-y border-[#191930]" ref={containerRef}>
      <div className="mx-auto max-w-5xl px-6">
        {/* Section Heading */}
        <div className="mb-14 text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
            04_history
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
            Work Experience
          </h2>
          <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto" />
        </div>

        {/* Timeline container */}
        <motion.div
          variants={containerVariants}
          initial={shouldReduceMotion ? "visible" : "hidden"}
          animate={isIntersecting || shouldReduceMotion ? "visible" : "hidden"}
          className="relative border-l border-[#191930] ml-2 md:ml-6 space-y-10"
        >
          {initialExperience.map((exp) => (
            <motion.div
              variants={itemVariants}
              key={exp.id}
              className="relative pl-5 md:pl-10 group"
            >
              {/* Timeline icon bullet */}
              <div className="absolute -left-[13px] md:-left-[17px] top-1.5 flex h-6 w-6 md:h-8 md:w-8 items-center justify-center rounded-full border border-border-primary dark:border-zinc-800 bg-bg-card dark:bg-zinc-950 text-text-muted dark:text-zinc-400 group-hover:text-brand-primary dark:group-hover:text-purple-400 group-hover:border-brand-primary/50 transition-colors duration-300 shadow-sm">
                <Briefcase className="h-3.5 w-3.5 md:h-4 md:w-4" />
              </div>

              {/* Timeline Content card */}
              <div className="rounded-[20px] border border-border-primary bg-bg-card p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                {/* Header specs */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-divider dark:border-zinc-900 pb-4 mb-4 select-none">
                  <div>
                    <h3 className="text-sm font-bold text-text-secondary dark:text-zinc-100 uppercase tracking-wider">
                      {exp.role}
                    </h3>
                    <div className="text-[10px] font-mono text-text-muted mt-0.5">
                      {exp.company} • <span className="text-brand-primary dark:text-purple-400">{exp.type}</span>
                      {exp.location ? ` • ${exp.location}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[9px] text-brand-primary dark:text-zinc-400 uppercase bg-brand-light dark:bg-zinc-900 border border-brand-accent-light dark:border-zinc-800/80 px-2 py-0.5 rounded-md self-start md:self-center">
                    <Calendar size={10} /> {exp.period}
                  </div>
                </div>

                {/* Responsibilities list */}
                <div className="space-y-2 mb-4">
                  {exp.responsibilities.map((resp, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-text-body dark:text-zinc-400 leading-relaxed font-sans">
                      <span className="text-brand-primary mt-1">•</span>
                      <span>{resp}</span>
                    </div>
                  ))}
                </div>

                {/* Achievements list */}
                {exp.achievements && exp.achievements.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-divider dark:border-zinc-900/60">
                    <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-brand-primary dark:text-purple-400 mb-2">
                      <Trophy size={11} /> Key Achievements
                    </div>
                    <div className="space-y-1.5">
                      {exp.achievements.map((ach, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-text-body dark:text-zinc-400 leading-relaxed font-sans">
                          <span className="text-[#21D4FD] mt-0.5 font-mono text-[11px]">✓</span>
                          <span>{ach}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
