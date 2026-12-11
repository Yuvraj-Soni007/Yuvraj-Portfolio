"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Calendar,
  Code,
  Cpu,
  ExternalLink,
  FileCode2,
  Gauge,
  Layers,
  Shield,
  Target,
  X,
} from "lucide-react";
import { FaGithub as Github } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import type { Project } from "@/types";

interface ProjectCaseStudyModalProps {
  project: Project | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ProjectCaseStudyModal({
  project,
  onClose,
}: ProjectCaseStudyModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move initial keyboard focus inside the modal dialog
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [project, onClose]);

  const hasLiveUrl = Boolean(project?.liveUrl && project.liveUrl !== "#");
  const hasGithubUrl = Boolean(project?.githubUrl && project.githubUrl !== "#");

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-modal-title"
            aria-describedby="case-study-modal-summary"
            initial={shouldReduceMotion ? false : { scale: 0.97, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { scale: 0.97, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[24px] border border-[#191930] bg-[#0B0B18] p-6 md:p-8 shadow-2xl"
          >
            {/* Close Button */}
            <button
              ref={closeButtonRef}
              type="button"
              aria-label={`Close ${project.title} case study modal`}
              onClick={onClose}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-[#191930] bg-[#050509] text-[#A1A1B5] transition-colors hover:border-[#21D4FD]/50 hover:text-[#F5F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21D4FD] cursor-pointer"
            >
              <X size={15} />
            </button>

            {/* Header */}
            <div className="border-b border-[#191930] pb-6 mb-6 pr-10">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5] mb-3">
                <span className="inline-flex items-center gap-1 rounded-md border border-[#268BFF]/30 bg-[#050509] px-2.5 py-0.5 text-[#21D4FD]">
                  <Calendar size={11} /> {project.timeline || "Completed"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-2.5 py-0.5 text-[#A78BFA]">
                  Engineering Case Study
                </span>
                {project.domainCategory && (
                  <span className="rounded-md border border-[#191930] bg-[#050509] px-2.5 py-0.5 text-[#A1A1B5]">
                    {project.domainCategory}
                  </span>
                )}
              </div>

              <h2
                id="case-study-modal-title"
                className="text-xl md:text-2xl font-extrabold tracking-tight text-[#F5F5FF]"
              >
                {project.title}
              </h2>
              <p
                id="case-study-modal-summary"
                className="mt-2 text-xs md:text-sm text-[#A1A1B5] leading-relaxed font-sans"
              >
                {project.description}
              </p>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[#050509] border border-[#191930] px-2.5 py-0.5 font-mono text-[9px] text-[#A1A1B5]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {project.image && (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#191930] bg-[#050509] mb-6">
                <Image
                  src={project.image}
                  alt={`${project.title} architecture preview`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 820px"
                  className="object-cover"
                />
              </div>
            )}

            {/* 4-Part Staff Engineering Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-5">
                {/* 1. The Problem & Context */}
                <section className="rounded-xl border border-[#191930] bg-[#050509]/85 p-5">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#21D4FD] mb-2 flex items-center gap-1.5">
                    <Target size={13} /> 01. The Problem &amp; Context
                  </h3>
                  <p className="text-xs md:text-sm text-[#A1A1B5] font-sans leading-relaxed">
                    {project.problemStatement || project.description}
                  </p>
                </section>

                {/* 2. System Architecture & Stack Decisions */}
                <section className="rounded-xl border border-[#191930] bg-[#050509]/85 p-5 space-y-3">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#268BFF] flex items-center gap-1.5">
                    <Cpu size={13} /> 02. System Architecture &amp; Stack Decisions
                  </h3>
                  {project.architecture && (
                    <div className="rounded-lg border border-[#191930] bg-[#0B0B18] p-3 font-mono text-[11px] text-[#E4E4F5] leading-relaxed">
                      {project.architecture}
                    </div>
                  )}
                  {project.stackDecisions && (
                    <p className="text-xs text-[#A1A1B5] font-sans leading-relaxed">
                      {project.stackDecisions}
                    </p>
                  )}
                </section>

                {/* 3. Key Technical Challenge & Solution */}
                <section className="rounded-xl border border-[#191930] bg-[#050509]/85 p-5">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#8B5CF6] mb-2 flex items-center gap-1.5">
                    <Shield size={13} /> 03. Key Technical Challenge &amp; Solution
                  </h3>
                  <p className="text-xs md:text-sm text-[#A1A1B5] font-sans leading-relaxed">
                    {project.challenges ||
                      "Designed modular boundaries and input validation to isolate failure modes and keep latency predictable."}
                  </p>
                </section>
              </div>

              <div className="lg:col-span-5 space-y-5">
                {/* 4. Impact / Metrics */}
                <section className="rounded-xl border border-[#268BFF]/30 bg-[#268BFF]/10 p-5 space-y-3">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#21D4FD] flex items-center gap-1.5">
                    <Gauge size={13} /> 04. Impact &amp; Metrics
                  </h3>
                  {project.performance && (
                    <p className="text-xs text-[#F5F5FF]/90 font-sans leading-relaxed">
                      {project.performance}
                    </p>
                  )}
                  {project.metrics && project.metrics.length > 0 && (
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      {project.metrics.map((m) => {
                        const isPlaceholder = m.value.includes("[METRIC:");
                        return (
                          <div
                            key={m.label}
                            className={`rounded-lg border px-3 py-2 ${
                              isPlaceholder
                                ? "border-[#8B5CF6]/40 bg-[#050509]/90"
                                : "border-[#191930] bg-[#050509]"
                            }`}
                          >
                            <div className="font-mono text-[8px] uppercase tracking-wider text-[#A1A1B5]">
                              {m.label}
                            </div>
                            <div
                              className={`font-mono text-[11px] font-bold mt-0.5 ${
                                isPlaceholder ? "text-[#A78BFA]" : "text-[#21D4FD]"
                              }`}
                            >
                              {m.value}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Core Capabilities */}
                {project.features.length > 0 && (
                  <section className="rounded-xl border border-[#191930] bg-[#050509]/85 p-5">
                    <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#8B5CF6] mb-2.5 flex items-center gap-1.5">
                      <Layers size={13} /> Engineering Highlights
                    </h3>
                    <ul className="space-y-1.5">
                      {project.features.slice(0, 4).map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[#A1A1B5] font-sans leading-relaxed"
                        >
                          <span className="text-[#21D4FD] mt-0.5">•</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {project.codeSnippet && (
                  <section>
                    <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#8B5CF6] mb-2 flex items-center gap-1.5">
                      <Code size={13} /> Implementation Excerpt
                    </h3>
                    <pre className="p-4 rounded-xl bg-[#050509] text-[10px] text-[#E2E2F5] font-mono overflow-x-auto leading-relaxed border border-[#191930] max-h-44 overflow-y-auto">
                      <code>{project.codeSnippet}</code>
                    </pre>
                  </section>
                )}

                {/* Modal CTAs */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {hasLiveUrl && (
                    <Button variant="premium" asChild className="flex-1">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open live demo for ${project.title}`}
                        className="inline-flex items-center justify-center gap-2"
                      >
                        <ExternalLink size={14} /> Live Demo
                      </a>
                    </Button>
                  )}

                  {hasGithubUrl && (
                    <Button variant="outline" asChild className="flex-1">
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View GitHub source code for ${project.title}`}
                        className="inline-flex items-center justify-center gap-2"
                      >
                        <Github size={14} /> Source Code
                      </a>
                    </Button>
                  )}

                  <Button
                    variant={hasLiveUrl ? "outline" : "premium"}
                    asChild
                    className="w-full"
                  >
                    <Link
                      href={`/projects/${project.id}`}
                      aria-label={`Read full engineering case study page for ${project.title}`}
                      className="inline-flex items-center justify-center gap-2"
                    >
                      <FileCode2 size={14} /> Open Full Article Page
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
