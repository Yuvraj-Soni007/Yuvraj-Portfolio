"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { projectsData } from "@/data";
import { SOCIAL_LINKS } from "@/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  FileCode2,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import { FaGithub as Github } from "react-icons/fa6";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";
import ProjectCaseStudyModal from "./project-case-study-modal";

const DOMAIN_TABS = [
  { id: "All", label: "All Projects" },
  { id: "Full-Stack", label: "Full-Stack" },
  { id: "AI & ML", label: "AI & ML" },
  { id: "UI/UX & Frontend", label: "UI/UX & Frontend" },
] as const;

type DomainFilter = (typeof DOMAIN_TABS)[number]["id"];

function matchesDomainFilter(project: Project, filter: DomainFilter): boolean {
  if (filter === "All") return true;
  if (project.domainCategory === filter) return true;

  const tagsLower = project.tags.map((t) => t.toLowerCase());
  if (filter === "Full-Stack") {
    return (
      tagsLower.some((t) =>
        ["next.js", "node.js", "express", "flask", "mern", "docker", "rest apis"].includes(t)
      ) && tagsLower.some((t) => ["react", "next.js"].includes(t))
    );
  }
  if (filter === "AI & ML") {
    return tagsLower.some((t) =>
      [
        "llms",
        "nlp",
        "tensorflow",
        "opencv",
        "deep learning",
        "computer vision",
        "cnn",
        "dqn",
        "reinforcement learning",
        "svm",
      ].includes(t)
    );
  }
  if (filter === "UI/UX & Frontend") {
    return tagsLower.some((t) =>
      ["react", "next.js", "tailwind css", "framer motion", "three.js"].includes(t)
    );
  }
  return false;
}

interface ProjectsProps {
  initialProjects?: Project[];
  githubUrl?: string;
}

export default function Projects({ initialProjects = projectsData, githubUrl }: ProjectsProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<DomainFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLElement>({ threshold: 0.05 });

  const githubProfileUrl = githubUrl && githubUrl !== "#" ? githubUrl : SOCIAL_LINKS.github;

  const openCaseStudy = useCallback((project: Project, triggerEl: HTMLElement) => {
    lastTriggerRef.current = triggerEl;
    setSelectedProject(project);
  }, []);

  const closeCaseStudy = useCallback(() => {
    setSelectedProject(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const filteredProjects = initialProjects.filter((project) => {
    const query = searchQuery.trim().toLowerCase();
    if (!matchesDomainFilter(project, activeFilter)) return false;
    if (!query) return true;
    return (
      project.title.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      project.tags.some((tag) => tag.toLowerCase().includes(query))
    );
  });

  // Tier 1: Top 3 Flagship projects; Tier 2: More Builds & Experiments
  const explicitlyFlagship = initialProjects.filter((p) => p.flagship).slice(0, 3);
  const flagshipSource = explicitlyFlagship.length > 0 ? explicitlyFlagship : initialProjects.slice(0, 3);
  const flagshipIds = new Set(flagshipSource.map((p) => p.id));

  const flagshipProjects = filteredProjects.filter((p) => flagshipIds.has(p.id));
  const archiveProjects = filteredProjects.filter((p) => !flagshipIds.has(p.id));

  const tabCounts = DOMAIN_TABS.reduce<Record<DomainFilter, number>>((acc, tab) => {
    acc[tab.id] = initialProjects.filter((p) => matchesDomainFilter(p, tab.id)).length;
    return acc;
  }, {} as Record<DomainFilter, number>);

  const renderFlagshipCard = (project: Project) => {
    const hasLiveUrl = Boolean(project.liveUrl && project.liveUrl !== "#");
    const hasGithubUrl = Boolean(project.githubUrl && project.githubUrl !== "#");
    const keyHighlight = project.metrics?.[0];

    return (
      <Card
        key={project.id}
        className="group h-full flex flex-col justify-between overflow-hidden bg-[#0B0B18] border border-[#191930] rounded-2xl hover:-translate-y-1 hover:border-[#8B5CF6]/50 hover:shadow-[0_16px_38px_rgba(38,139,255,0.1)] transition-all duration-300"
      >
        <div>
          {/* Larger Flagship Preview */}
          {project.image && (
            <Link
              href={`/projects/${project.id}`}
              aria-label={`Open ${project.title} visual case study page`}
              className="relative block aspect-[16/9] w-full overflow-hidden border-b border-[#191930] bg-[#050509] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21D4FD]"
            >
              <Image
                src={project.image}
                alt={`${project.title} preview screenshot`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B18] via-[#0B0B18]/15 to-transparent opacity-85" />

              {/* Top Overlay Badges */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-md border border-[#21D4FD]/35 bg-[#050509]/90 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-[#21D4FD]">
                  <Sparkles size={10} /> Flagship Build
                </span>
                {keyHighlight && (
                  <span className="rounded-md border border-[#8B5CF6]/35 bg-[#050509]/90 px-2.5 py-1 font-mono text-[9px] text-[#F5F5FF]">
                    {keyHighlight.label}: <strong className="text-[#21D4FD]">{keyHighlight.value}</strong>
                  </span>
                )}
              </div>
            </Link>
          )}

          <div className="p-6 pb-0 space-y-3.5">
            <CardHeader className="p-0 space-y-2.5">
              <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-wider text-[#A1A1B5]">
                <span>{project.timeline || "Completed"}</span>
                {project.article?.readingTime && (
                  <span className="inline-flex items-center gap-1">
                    <Clock size={10} className="text-[#8B5CF6]" /> {project.article.readingTime}
                  </span>
                )}
              </div>
              <Link
                href={`/projects/${project.id}`}
                className="block group/title focus-visible:outline-none focus-visible:text-[#21D4FD]"
              >
                <CardTitle className="text-base font-bold text-[#F5F5FF] group-hover/title:text-[#21D4FD] transition-colors tracking-tight leading-snug line-clamp-2 min-h-[2.75rem]">
                  {project.title}
                </CardTitle>
              </Link>
            </CardHeader>

            <CardContent className="p-0 space-y-4">
              {/* Crisp 2-line Value Proposition */}
              <p className="text-xs text-[#A1A1B5] leading-relaxed font-sans line-clamp-2 min-h-[2.5rem]">
                {project.description}
              </p>

              {/* Tech Stack Pills */}
              <div className="flex flex-wrap gap-1.5">
                {project.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[#050509] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#A1A1B5] group-hover:border-[#8B5CF6]/30 transition-colors"
                  >
                    {tag}
                  </span>
                ))}
                {project.tags.length > 4 && (
                  <span className="rounded-md bg-[#050509] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#8B5CF6]">
                    +{project.tags.length - 4}
                  </span>
                )}
              </div>

              {/* Concise Technical Impact Line */}
              {project.metrics && project.metrics[1] && (
                <div className="rounded-xl border border-[#191930] bg-[#050509]/85 px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1B5]">
                    {project.metrics[1].label}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#21D4FD]">
                    {project.metrics[1].value}
                  </span>
                </div>
              )}
            </CardContent>
          </div>
        </div>

        {/* Flagship Footer Actions */}
        <div className="p-6 pt-5 space-y-2.5 select-none">
          <div className="grid grid-cols-2 gap-2">
            {hasLiveUrl ? (
              <Button variant="premium" size="sm" asChild className="text-[10px]">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open live demo for ${project.title}`}
                  className="inline-flex items-center justify-center gap-1.5"
                >
                  <ExternalLink size={12} /> Live Demo
                </a>
              </Button>
            ) : (
              <Button variant="premium" size="sm" asChild className="text-[10px]">
                <Link
                  href={`/projects/${project.id}`}
                  aria-label={`Read interactive case study for ${project.title}`}
                  className="inline-flex items-center justify-center gap-1.5"
                >
                  <FileCode2 size={12} /> Full Article
                </Link>
              </Button>
            )}

            {hasGithubUrl ? (
              <Button variant="outline" size="sm" asChild className="text-[10px]">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View GitHub source code for ${project.title}`}
                  className="inline-flex items-center justify-center gap-1.5"
                >
                  <Github size={12} /> Source Code
                </a>
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled
                aria-label={`Source repository link pending for ${project.title}`}
                title="Public repository URL pending upload"
                className="text-[10px] opacity-60 cursor-not-allowed"
              >
                <Github size={12} className="mr-1.5" /> Repo Soon
              </Button>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={(e) => openCaseStudy(project, e.currentTarget)}
            aria-label={`View architecture and case study modal for ${project.title}`}
            className="w-full justify-between border-[#191930] bg-[#050509] text-[10px] font-mono uppercase tracking-wider text-[#E4E4F5] hover:border-[#21D4FD]/45 hover:text-[#21D4FD] cursor-pointer"
          >
            <span>View Architecture / Case Study</span>
            <ArrowRight size={12} />
          </Button>
        </div>
      </Card>
    );
  };

  const renderArchiveCard = (project: Project) => {
    const hasLiveUrl = Boolean(project.liveUrl && project.liveUrl !== "#");
    const hasGithubUrl = Boolean(project.githubUrl && project.githubUrl !== "#");
    const keyMetric = project.metrics?.[0];

    return (
      <Card
        key={project.id}
        className="group h-full flex flex-col justify-between overflow-hidden bg-[#0B0B18] border border-[#191930] rounded-2xl hover:-translate-y-1 hover:border-[#268BFF]/45 hover:shadow-[0_12px_30px_rgba(38,139,255,0.08)] transition-all duration-300"
      >
        <div>
          {project.image && (
            <Link
              href={`/projects/${project.id}`}
              aria-label={`Open ${project.title} detail page`}
              className="relative block aspect-[16/9] w-full overflow-hidden border-b border-[#191930] bg-[#050509] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21D4FD]"
            >
              <Image
                src={project.image}
                alt={`${project.title} preview screenshot`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B18] via-transparent to-transparent opacity-80" />
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                <span className="rounded border border-[#191930] bg-[#050509]/90 px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider text-[#A1A1B5]">
                  {project.domainCategory || "Build"}
                </span>
                {keyMetric && (
                  <span className="rounded border border-[#8B5CF6]/30 bg-[#050509]/90 px-2 py-0.5 font-mono text-[8px] text-[#21D4FD]">
                    {keyMetric.value}
                  </span>
                )}
              </div>
            </Link>
          )}

          <div className="p-5 pb-0 space-y-3">
            <CardHeader className="p-0">
              <Link
                href={`/projects/${project.id}`}
                className="block group/title focus-visible:outline-none focus-visible:text-[#21D4FD]"
              >
                <CardTitle className="text-sm font-bold text-[#F5F5FF] group-hover/title:text-[#21D4FD] transition-colors tracking-tight leading-snug line-clamp-2 min-h-[2.5rem]">
                  {project.title}
                </CardTitle>
              </Link>
            </CardHeader>

            <CardContent className="p-0 space-y-3">
              <p className="text-xs text-[#A1A1B5] leading-relaxed font-sans line-clamp-2 min-h-[2.5rem]">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {project.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-[#050509] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#A1A1B5]"
                  >
                    {tag}
                  </span>
                ))}
                {project.tags.length > 3 && (
                  <span className="rounded bg-[#050509] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#8B5CF6]">
                    +{project.tags.length - 3}
                  </span>
                )}
              </div>
            </CardContent>
          </div>
        </div>

        {/* Archive Card Footer */}
        <div className="flex items-center justify-between gap-2 p-5 pt-4 select-none">
          <div className="flex items-center gap-1.5">
            {hasLiveUrl && (
              <Button variant="outline" size="icon" asChild className="h-8 w-8">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open live demo for ${project.title}`}
                  title="Live Demo"
                >
                  <ExternalLink size={13} className="text-[#21D4FD]" />
                </a>
              </Button>
            )}
            {hasGithubUrl && (
              <Button variant="outline" size="icon" asChild className="h-8 w-8">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View GitHub repository for ${project.title}`}
                  title="GitHub Source Code"
                >
                  <Github size={13} />
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" asChild className="text-[10px] h-8">
              <Link
                href={`/projects/${project.id}`}
                aria-label={`Open full article for ${project.title}`}
                className="inline-flex items-center gap-1"
              >
                <FileCode2 size={11} className="text-[#21D4FD]" /> Article
              </Link>
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={(e) => openCaseStudy(project, e.currentTarget)}
            aria-label={`Open architecture case study modal for ${project.title}`}
            className="h-8 border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[10px] font-mono text-[#F5F5FF] hover:bg-[#8B5CF6]/20 hover:border-[#21D4FD]/50 cursor-pointer"
          >
            Case Study <ArrowRight size={11} className="ml-1" />
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <section
      id="projects"
      className="scroll-mt-24 py-24 bg-[#050509]"
      ref={containerRef}
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 text-center md:text-left">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
              03_creations
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
              Featured Projects &amp; Engineering Archive
            </h2>
            <p className="mt-2.5 text-xs md:text-sm text-[#A1A1B5] max-w-2xl font-sans">
              Production-oriented systems across distributed execution, LLM evaluation pipelines, computer vision, and full-stack web architecture.
            </p>
            <div className="mt-3 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto md:mx-0" />
          </div>

          <Button variant="outline" size="sm" asChild className="self-center md:self-auto">
            <a
              href={`${githubProfileUrl}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Browse all GitHub repositories by Yuvraj Soni"
              className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider"
            >
              <Github size={13} className="text-[#21D4FD]" />
              Browse GitHub Repositories
              <ExternalLink size={11} />
            </a>
          </Button>
        </div>

        {/* Accessible Category Filter Tabs + Search (Zero Layout Shift) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-12 select-none">
          <div
            role="tablist"
            aria-label="Filter projects by engineering domain"
            className="flex flex-wrap gap-2"
          >
            {DOMAIN_TABS.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id.replace(/[^a-z0-9]/gi, "-").toLowerCase()}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="projects-tabpanel"
                  onClick={() => setActiveFilter(tab.id)}
                  className={cn(
                    "relative px-4 py-2 rounded-lg font-mono text-[10px] uppercase tracking-wider border transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21D4FD]",
                    isSelected
                      ? "bg-[#8B5CF6]/20 border-[#8B5CF6] text-[#F5F5FF] shadow-[0_0_18px_rgba(139,92,246,0.22)]"
                      : "bg-[#0B0B18] border-[#191930] text-[#A1A1B5] hover:text-[#F5F5FF] hover:border-[#268BFF]/40"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="ml-1.5 text-[9px] text-[#21D4FD]">
                    ({tabCounts[tab.id] ?? 0})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#A1A1B5]" aria-hidden="true" />
            <Input
              type="text"
              aria-label="Search projects by title, stack, or keyword"
              placeholder="Search stack or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 border border-[#191930] bg-[#0B0B18] text-[#F5F5FF] placeholder:text-[#A1A1B5]/60 focus-visible:ring-[#268BFF]"
            />
          </div>
        </div>

        {/* Tab Panel Results (Fixed min-height prevents layout collapse on filter) */}
        <motion.div
          id="projects-tabpanel"
          role="tabpanel"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={isIntersecting || shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.4 }}
          className="space-y-14 min-h-[420px]"
        >
          {/* Tier 1: Featured Flagship Projects */}
          {flagshipProjects.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#191930] pb-3">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#21D4FD]">
                  <Sparkles size={13} /> Flagship Engineering Builds
                </div>
                <span className="font-mono text-[10px] text-[#A1A1B5]">
                  {flagshipProjects.length} Featured
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
                {flagshipProjects.map((project) => renderFlagshipCard(project))}
              </div>
            </div>
          )}

          {/* Tier 2: More Builds & Experiments */}
          {archiveProjects.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#191930] pb-3">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8B5CF6]">
                  <Layers size={13} /> More Builds &amp; Experiments
                </div>
                <span className="font-mono text-[10px] text-[#A1A1B5]">
                  {archiveProjects.length} Builds
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {archiveProjects.map((project) => renderArchiveCard(project))}
              </div>
            </div>
          )}

          {filteredProjects.length === 0 && (
            <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-12 text-center space-y-3">
              <p className="font-mono text-xs text-[#A1A1B5]">
                No projects match &ldquo;{searchQuery || activeFilter}&rdquo;.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveFilter("All");
                  setSearchQuery("");
                }}
                className="cursor-pointer"
              >
                Reset Filters
              </Button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Accessible Engineering Case Study Modal */}
      <ProjectCaseStudyModal project={selectedProject} onClose={closeCaseStudy} />
    </section>
  );
}
