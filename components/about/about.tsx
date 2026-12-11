"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Award, Briefcase, Zap, ExternalLink } from "lucide-react";
import { SOCIAL_LINKS } from "@/constants";
import GitGraph from "@/components/shared/git-graph";
import LeetCodeCard from "@/components/shared/leetcode-card";
import type { PublicProfile } from "@/lib/db/portfolio";

interface AboutProps {
  profile?: PublicProfile;
  projectsCount?: number;
  certificatesCount?: number;
}

export default function About({ profile, projectsCount, certificatesCount }: AboutProps) {
  const shouldReduceMotion = useReducedMotion();
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });

  const stats = [
    { label: "Projects Built", value: projectsCount ? `${projectsCount}+` : "8+", icon: Zap, color: "text-[#21D4FD]" },
    { label: "Certifications", value: certificatesCount ? String(certificatesCount) : "7", icon: Award, color: "text-[#268BFF]" },
    { label: "Current CGPA", value: "7.93", icon: GraduationCap, color: "text-[#8B5CF6]" },
    { label: "LeetCode Solved", value: "42", icon: Briefcase, color: "text-[#A78BFA]", href: profile?.leetcode_url || SOCIAL_LINKS.leetcode }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: shouldReduceMotion ? 0 : 0.12 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 18 },
    visible: { opacity: 1, y: 0, transition: { duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" as const } }
  };

  return (
    <section id="about" className="py-24 bg-[#050509]" ref={containerRef}>
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center md:text-left">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">01_profile</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">About Me</h2>
          <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto md:mx-0" />
        </div>

        <motion.div
          variants={containerVariants}
          initial={shouldReduceMotion ? "visible" : "hidden"}
          animate={isIntersecting || shouldReduceMotion ? "visible" : "hidden"}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
        >
          {/* Biography Block */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div variants={itemVariants} className="space-y-4">
              <h3 className="text-lg font-bold text-text-secondary dark:text-zinc-100">
                Engineering Scalable Platforms &amp; Applied AI Systems
              </h3>
              <p className="text-text-body dark:text-zinc-400 text-xs md:text-sm leading-relaxed font-sans">
                I&apos;m Yuvraj Soni, a Computer Science &amp; Engineering undergraduate specializing in Artificial Intelligence and Machine Learning at Vellore Institute of Technology, Bhopal (CGPA: 7.93). I design and ship production-oriented full-stack web applications and real-time ML pipelines—bridging clean API contracts with measurable runtime performance.
              </p>
              <p className="text-text-body dark:text-zinc-400 text-xs md:text-sm leading-relaxed font-sans">
                Across internships and independent engineering builds, I have delivered cross-platform React Native workflows for 100+ volunteers with offline REST caching, designed adaptive telemetry dashboards in Figma cutting developer handoff time by 30%, engineered a Docker-sandboxed code execution judge, and trained 30 FPS MobileNetV3 computer vision pipelines at 94% validation accuracy.
              </p>
              <p className="text-text-body dark:text-zinc-400 text-xs md:text-sm leading-relaxed font-sans">
                Outside core engineering across TypeScript, Python, Java, React, Next.js, Node.js, TensorFlow, and Docker, I serve as Floor Student Representative (FSR) for AY 2026–2027 and pursue structured Russian language study at Synergy University.
              </p>
            </motion.div>

            {/* Stats Cards Row */}
            <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                const cardInner = (
                  <Card className="h-full bg-bg-card border border-border-primary p-4 rounded-[20px] shadow-sm hover:-translate-y-1 hover:border-[#8B5CF6]/40 hover:shadow-md transition-all duration-300">
                    <CardContent className="p-0 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <Icon className={`${stat.color}`} size={16} />
                        {"href" in stat && stat.href && (
                          <ExternalLink size={11} className="text-[#A1A1B5]" />
                        )}
                      </div>
                      <div className="text-xl font-bold font-mono tracking-tight text-text-primary dark:text-zinc-100">{stat.value}</div>
                      <div className="text-[9px] font-mono text-text-muted uppercase tracking-wider leading-tight">{stat.label}</div>
                    </CardContent>
                  </Card>
                );

                return "href" in stat && stat.href ? (
                  <a
                    key={idx}
                    href={stat.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="View LeetCode Profile"
                    className="block"
                  >
                    {cardInner}
                  </a>
                ) : (
                  <div key={idx}>{cardInner}</div>
                );
              })}
            </motion.div>

            {/* Analytics widgets row */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <GitGraph />
              <LeetCodeCard />
            </motion.div>
          </div>

          {/* Quick Profile Block */}
          <div className="lg:col-span-5 space-y-6">
            <motion.div variants={itemVariants} className="space-y-4">
              <h3 className="text-lg font-bold text-text-secondary dark:text-zinc-100">Quick Profile</h3>
              <div className="rounded-[20px] border border-border-primary bg-bg-card p-6 shadow-sm space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-brand-primary font-mono text-xs font-bold mt-0.5">→</span>
                    <div>
                      <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Engineering Focus</span>
                      <p className="text-xs text-text-body dark:text-zinc-300 mt-0.5">Full-Stack Web (Next.js / React / Node.js), Mobile (React Native), Applied AI &amp; Computer Vision</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-brand-primary font-mono text-xs font-bold mt-0.5">→</span>
                    <div>
                      <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Core Technologies</span>
                      <p className="text-xs text-text-body dark:text-zinc-300 mt-0.5">TypeScript, Python, Java, C++, React, Next.js, Node.js, Flask, TensorFlow, PyTorch, Docker</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-brand-primary font-mono text-xs font-bold mt-0.5">→</span>
                    <div>
                      <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Systems &amp; Data</span>
                      <p className="text-xs text-text-body dark:text-zinc-300 mt-0.5">PostgreSQL, Supabase (Auth / RLS / Storage), MongoDB, MySQL, REST APIs, Container Isolation</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-brand-primary font-mono text-xs font-bold mt-0.5">→</span>
                    <div>
                      <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Languages</span>
                      <p className="text-xs text-text-body dark:text-zinc-300 mt-0.5">English (Professional), Hindi (Native), Russian (Academic Coursework)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-brand-primary font-mono text-xs font-bold mt-0.5">→</span>
                    <div>
                      <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Target Roles</span>
                      <p className="text-xs text-text-body dark:text-zinc-300 mt-0.5">Software Engineer, Full-Stack Developer, or Applied AI/ML Engineer building reliable products at scale</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
