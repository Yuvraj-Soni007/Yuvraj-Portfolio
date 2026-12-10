"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { projectsData } from "@/data";
import { SOCIAL_LINKS } from "@/constants";
import type { Project } from "@/types";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, ExternalLink, Layers, X, Calendar, Cpu, Shield, Code, ArrowRight, FileCode2, Clock } from "lucide-react";
import { FaGithub as Github } from "react-icons/fa6";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const PROJECT_CATEGORIES = ["All", "Python", "React", "Next.js", "Node.js", "Docker", "LLMs", "TensorFlow", "Computer Vision"] as const;

interface ProjectsProps {
  initialProjects?: Project[];
  githubUrl?: string;
}

export default function Projects({ initialProjects = projectsData, githubUrl }: ProjectsProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<typeof PROJECT_CATEGORIES[number]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLElement>({ threshold: 0.05 });

  const githubProfileUrl = githubUrl && githubUrl !== "#" ? githubUrl : SOCIAL_LINKS.github;

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject]);

  // Filter projects by category and search keyword
  const filteredProjects = initialProjects.filter((project) => {
    const matchesCategory =
      activeCategory === "All" ||
      project.tags.some((tag) => tag.toLowerCase() === activeCategory.toLowerCase());

    const matchesSearch =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  return (
    <section id="projects" className="py-24 bg-[#050509]" ref={containerRef}>
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-14 flex flex-col md:flex-row md:items-end justify-between gap-6 text-center md:text-left">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
              03_creations
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
              Featured Projects
            </h2>
            <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto md:mx-0" />
          </div>

          <Button variant="outline" size="sm" asChild className="self-center md:self-auto">
            <a
              href={`${githubProfileUrl}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider"
            >
              <Github size={13} className="text-[#21D4FD]" />
              Browse GitHub Repositories
              <ExternalLink size={11} />
            </a>
          </Button>
        </div>

        {/* Search and Filter Controls Layout */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 select-none">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 order-2 md:order-1">
            {PROJECT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-all duration-300 border cursor-pointer",
                  activeCategory === category
                    ? "bg-[#8B5CF6] border-[#8B5CF6] text-[#F5F5FF] shadow-[0_0_18px_rgba(139,92,246,0.3)]"
                    : "bg-[#0B0B18] border-[#191930] text-[#A1A1B5] hover:text-[#F5F5FF] hover:border-[#268BFF]/40"
                )}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Search Input Box */}
          <div className="relative max-w-xs w-full order-1 md:order-2">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#A1A1B5]" />
            <Input
              type="text"
              placeholder="Search by keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 border border-[#191930] bg-[#0B0B18] text-[#F5F5FF] placeholder:text-[#A1A1B5]/60 focus-visible:ring-[#268BFF]"
            />
          </div>
        </div>

        {/* Projects Cards Grid */}
        <motion.div
          layout={!shouldReduceMotion}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={isIntersecting || shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                layout={!shouldReduceMotion}
                key={project.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: 14 }}
                transition={{ duration: 0.35 }}
                className="h-full"
              >
                <Card className="group h-full flex flex-col justify-between overflow-hidden bg-[#0B0B18] border border-[#191930] rounded-2xl hover:-translate-y-1 hover:border-[#8B5CF6]/45 hover:shadow-[0_14px_36px_rgba(38,139,255,0.08)] transition-all duration-300">
                  <div>
                    {/* Visual Preview Header */}
                    {project.image && (
                      <Link
                        href={`/projects/${project.id}`}
                        className="relative block aspect-[16/9] w-full overflow-hidden border-b border-[#191930] bg-[#050509]"
                      >
                        <Image
                          src={project.image}
                          alt={`${project.title} screenshot preview`}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B18] via-transparent to-transparent opacity-80" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="rounded-md border border-[#8B5CF6]/30 bg-[#050509]/85 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-[#F5F5FF]">
                            {project.timeline ? project.timeline.split(" – ")[0] : "Active"}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {project.article?.readingTime && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-[#191930] bg-[#050509]/85 px-2 py-1 font-mono text-[9px] text-[#A1A1B5]">
                                <Clock size={9} className="text-[#8B5CF6]" /> {project.article.readingTime}
                              </span>
                            )}
                            {project.featured && (
                              <span className="rounded-md border border-[#21D4FD]/30 bg-[#050509]/85 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-[#21D4FD]">
                                Featured
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    )}

                    <div className="p-6 pb-0 space-y-4">
                      <CardHeader className="p-0">
                        <div className="flex justify-between items-start gap-4">
                          <Link href={`/projects/${project.id}`} className="group/title">
                            <CardTitle className="text-sm md:text-base font-bold text-[#F5F5FF] group-hover/title:text-[#21D4FD] transition-colors tracking-tight leading-snug">
                              {project.title}
                            </CardTitle>
                          </Link>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-[#050509] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#A1A1B5] group-hover:border-[#8B5CF6]/25 transition-colors"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </CardHeader>

                      <CardContent className="p-0 space-y-4">
                        <p className="text-xs text-[#A1A1B5] leading-relaxed font-sans line-clamp-3">
                          {project.description}
                        </p>

                        {/* Compact Key Metrics Strip */}
                        {project.metrics && project.metrics.length > 0 && (
                          <div className="grid grid-cols-2 gap-2">
                            {project.metrics.slice(0, 2).map((metric) => (
                              <div
                                key={metric.label}
                                className="rounded-lg border border-[#191930] bg-[#050509]/80 px-3 py-2"
                              >
                                <div className="font-mono text-[8px] uppercase tracking-wider text-[#A1A1B5]">
                                  {metric.label}
                                </div>
                                <div className="font-mono text-[11px] font-bold text-[#21D4FD] mt-0.5">
                                  {metric.value}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Features checklist */}
                        <div className="space-y-1.5 bg-[#050509]/80 border border-[#191930] p-3.5 rounded-xl">
                          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-[#8B5CF6] mb-1">
                            <Layers size={10} /> Highlights
                          </div>
                          {project.features.slice(0, 3).map((feat, idx) => (
                            <div key={idx} className="flex items-start gap-1.5 text-[11px] text-[#A1A1B5] font-sans line-clamp-1">
                              <span className="text-[#21D4FD] mt-0.5">•</span>
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 p-6 pt-5 select-none">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="text-[10px] border-[#191930] hover:border-[#268BFF]/50"
                      >
                        <Link href={`/projects/${project.id}`} className="inline-flex items-center gap-1.5">
                          <FileCode2 size={12} className="text-[#21D4FD]" /> Project Article
                        </Link>
                      </Button>

                      {project.githubUrl && project.githubUrl !== "#" && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="text-[10px]"
                        >
                          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5">
                            <Github size={12} /> Code
                          </a>
                        </Button>
                      )}

                      {project.liveUrl && project.liveUrl !== "#" && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="text-[10px]"
                        >
                          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5">
                            <ExternalLink size={12} /> Live Demo
                          </a>
                        </Button>
                      )}
                    </div>

                    <Button
                      variant="premium"
                      size="sm"
                      className="flex items-center gap-1.5 cursor-pointer text-[10px]"
                      onClick={() => setSelectedProject(project)}
                    >
                      <span>View Specs</span>
                      <ArrowRight size={11} />
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredProjects.length === 0 && (
          <div className="text-center font-mono text-[#A1A1B5] py-12">
            No projects identified matching criteria_
          </div>
        )}
      </div>

      {/* Project Specs Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedProject.title} specifications`}
              initial={shouldReduceMotion ? false : { scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { scale: 0.96, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[24px] border border-[#191930] bg-[#0B0B18] p-6 md:p-8 shadow-2xl relative"
            >
              {/* Close Button */}
              <button
                type="button"
                aria-label="Close project specifications"
                onClick={() => setSelectedProject(null)}
                className="absolute right-4 top-4 text-[#A1A1B5] hover:text-[#F5F5FF] transition-colors cursor-pointer h-8 w-8 flex items-center justify-center border border-[#191930] hover:border-[#8B5CF6]/50 rounded-lg bg-[#050509] z-10"
              >
                <X size={14} />
              </button>

              {/* Modal Header */}
              <div className="border-b border-[#191930] pb-6 mb-6 pr-8">
                <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-[#A1A1B5] uppercase mb-3">
                  <span className="flex items-center gap-1"><Calendar size={11} className="text-[#21D4FD]" /> {selectedProject.timeline || "Completed"}</span>
                  <span>•</span>
                  <span className="text-[#8B5CF6]">Spec Sheet</span>
                </div>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-[#F5F5FF]">
                  {selectedProject.title}
                </h2>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {selectedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-[#050509] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#A1A1B5]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {selectedProject.image && (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#191930] bg-[#050509] mb-6">
                  <Image
                    src={selectedProject.image}
                    alt={`${selectedProject.title} preview`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 800px"
                    className="object-cover"
                  />
                </div>
              )}

              {/* Modal Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Side: Summary, Features, Architecture */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#8B5CF6] mb-2 flex items-center gap-1.5">
                      <Cpu size={12} /> Overview
                    </h3>
                    <p className="text-xs md:text-sm text-[#A1A1B5] font-sans leading-relaxed">
                      {selectedProject.description}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#8B5CF6] mb-2 flex items-center gap-1.5">
                      <Layers size={12} /> Key Features
                    </h3>
                    <ul className="space-y-2">
                      {selectedProject.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#A1A1B5] font-sans leading-relaxed">
                          <span className="text-[#21D4FD] mt-1">•</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedProject.architecture && (
                      <div className="p-4 bg-[#050509] rounded-xl border border-[#191930]">
                        <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#268BFF] mb-1.5">
                          Architecture
                        </h4>
                        <p className="text-[11px] text-[#A1A1B5] font-sans leading-relaxed">
                          {selectedProject.architecture}
                        </p>
                      </div>
                    )}
                    {selectedProject.challenges && (
                      <div className="p-4 bg-[#050509] rounded-xl border border-[#191930]">
                        <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#8B5CF6] mb-1.5 flex items-center gap-1">
                          <Shield size={10} /> Hardening &amp; Challenge
                        </h4>
                        <p className="text-[11px] text-[#A1A1B5] font-sans leading-relaxed">
                          {selectedProject.challenges}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Performance, Code Snippet, CTAs */}
                <div className="lg:col-span-5 space-y-6">
                  {selectedProject.performance && (
                    <div className="p-4 bg-[#268BFF]/10 rounded-xl border border-[#268BFF]/30">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#21D4FD] mb-1.5">
                        Performance Metrics
                      </h3>
                      <p className="text-xs text-[#F5F5FF]/90 font-sans leading-relaxed">
                        {selectedProject.performance}
                      </p>
                    </div>
                  )}

                  {selectedProject.codeSnippet && (
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#8B5CF6] mb-2 flex items-center gap-1.5">
                        <Code size={12} /> Tech Implementation
                      </h3>
                      <pre className="p-4 rounded-xl bg-[#050509] text-[10px] text-[#E2E2F5] font-mono overflow-x-auto leading-relaxed border border-[#191930] max-h-48 overflow-y-auto">
                        <code>{selectedProject.codeSnippet}</code>
                      </pre>
                    </div>
                  )}

                  {selectedProject.futureImprovements && (
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#8B5CF6] mb-1.5">
                        Future Scope
                      </h3>
                      <p className="text-xs text-[#A1A1B5] font-sans leading-relaxed">
                        {selectedProject.futureImprovements}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button variant="premium" asChild className="flex-grow">
                      <Link href={`/projects/${selectedProject.id}`} className="inline-flex items-center justify-center gap-2">
                        <FileCode2 size={14} /> Open Full Case Study
                      </Link>
                    </Button>
                    {selectedProject.liveUrl && selectedProject.liveUrl !== "#" && (
                      <Button
                        variant="outline"
                        asChild
                        className="flex-grow"
                      >
                        <a href={selectedProject.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2">
                          <ExternalLink size={14} /> Live Demo
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
