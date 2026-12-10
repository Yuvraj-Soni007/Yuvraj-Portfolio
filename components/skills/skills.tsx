"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { SKILLS_DATA } from "@/constants";
import { cn } from "@/lib/utils";

export interface SkillItem {
  id?: string;
  name: string;
  category: string;
  icon_url?: string | null;
}

const DEFAULT_CATEGORIES = [
  "All",
  "Languages",
  "Frontend & Mobile",
  "Backend & Databases",
  "AI, ML & IoT",
  "Core CS & Tools",
] as const;

export default function Skills({ initialSkills }: { initialSkills?: SkillItem[] }) {
  const shouldReduceMotion = useReducedMotion();
  const skillsList: readonly SkillItem[] =
    initialSkills && initialSkills.length > 0 ? initialSkills : SKILLS_DATA;

  const categories = [
    "All",
    ...Array.from(
      new Set(
        skillsList.length > 0
          ? skillsList.map((s) => s.category)
          : [...DEFAULT_CATEGORIES.slice(1)]
      )
    ),
  ];

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLElement>({ threshold: 0.1 });

  const filteredSkills = skillsList.filter(
    (skill) => activeCategory === "All" || skill.category === activeCategory
  );

  return (
    <section id="skills" className="py-24 bg-[#0B0B18] border-y border-[#191930]" ref={containerRef}>
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-14 text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
            02_capabilities
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
            Technical Skillset
          </h2>
          <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto" />
        </div>

        {/* Categories Tab selectors */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12 select-none">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={cn(
                "px-4 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-all duration-300 border cursor-pointer",
                activeCategory === category
                  ? "bg-[#8B5CF6] border-[#8B5CF6] text-[#F5F5FF] shadow-[0_0_18px_rgba(139,92,246,0.3)]"
                  : "bg-[#050509] border-[#191930] text-[#A1A1B5] hover:text-[#F5F5FF] hover:border-[#268BFF]/40"
              )}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Skills Grid (Clean domain cards without arbitrary percentage bars) */}
        <motion.div
          layout={!shouldReduceMotion}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={isIntersecting || shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill) => (
              <motion.div
                layout={!shouldReduceMotion}
                key={skill.id || skill.name}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl border border-[#191930] bg-[#050509]/85 p-5 shadow-sm hover:-translate-y-1 hover:border-[#8B5CF6]/40 hover:shadow-[0_10px_28px_rgba(38,139,255,0.08)] transition-all duration-300 flex flex-col gap-3 group"
              >
                <div className="flex justify-between items-center gap-3">
                  <span className="text-xs font-bold text-[#F5F5FF] uppercase tracking-wider group-hover:text-[#21D4FD] transition-colors">
                    {skill.name}
                  </span>
                  <span className="text-[9px] font-mono text-[#A78BFA] bg-[#8B5CF6]/10 px-2 py-0.5 rounded border border-[#8B5CF6]/25 uppercase tracking-wider shrink-0">
                    {skill.category}
                  </span>
                </div>

                <div className="h-1 w-full rounded-full bg-[#131326] overflow-hidden">
                  <div className="h-full w-full rounded-full bg-gradient-to-r from-[#8B5CF6]/70 via-[#268BFF]/70 to-[#21D4FD]/70 opacity-75 group-hover:opacity-100 transition-opacity" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
