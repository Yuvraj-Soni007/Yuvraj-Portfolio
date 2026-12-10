import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, Code, Cpu, ExternalLink, Layers, Shield, Sparkles } from "lucide-react";
import { FaGithub as Github } from "react-icons/fa6";
import { getProjectBySlug, getPublishedProjects } from "@/lib/db/portfolio";
import { SOCIAL_LINKS } from "@/constants";
import { siteConfig } from "@/app/metadata";
import { Button } from "@/components/ui/button";

export const revalidate = 60;

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({
    id: project.id,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectBySlug(id);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: project.title,
    description: project.description,
    keywords: project.tags,
    alternates: {
      canonical: `/projects/${project.id}`,
    },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.description,
      url: `${siteConfig.url}/projects/${project.id}`,
      images: project.image ? [{ url: project.image, width: 1200, height: 675, alt: project.title }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const projects = await getPublishedProjects();
  const currentIndex = projects.findIndex((p) => p.id === id);
  const resolvedProject = currentIndex !== -1 ? projects[currentIndex] : await getProjectBySlug(id);

  if (!resolvedProject) {
    notFound();
  }

  const project = resolvedProject;
  const prevProject = currentIndex > 0 ? projects[currentIndex - 1] : null;
  const nextProject = currentIndex !== -1 && currentIndex < projects.length - 1 ? projects[currentIndex + 1] : null;
  const githubTarget =
    project.githubUrl && project.githubUrl !== "#"
      ? project.githubUrl
      : `${SOCIAL_LINKS.github}?tab=repositories`;
  const githubLabel =
    project.githubUrl && project.githubUrl !== "#" ? "View Repository" : "GitHub Repositories";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareSourceCode",
        name: project.title,
        description: project.description,
        programmingLanguage: project.tags,
        codeRepository: githubTarget,
        author: {
          "@type": "Person",
          name: "Yuvraj Soni",
          url: siteConfig.url,
        },
        url: `${siteConfig.url}/projects/${project.id}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${siteConfig.url}/#projects` },
          { "@type": "ListItem", position: 3, name: project.title, item: `${siteConfig.url}/projects/${project.id}` },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#050509] text-[#F5F5FF] pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Subtle Top Atmospheric Gradient */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_50%_0%,rgba(38,139,255,0.12)_0%,rgba(139,92,246,0.08)_40%,transparent_75%)]" />

      <div className="relative z-10 mx-auto max-w-5xl px-6 pt-12 md:pt-16">
        {/* Top Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#191930] pb-6 mb-10">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A1A1B5] hover:text-[#21D4FD] transition-colors"
          >
            <ArrowLeft size={14} /> Back to Portfolio Projects
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B5CF6]">
            Project Case Study
          </span>
        </div>

        {/* Header */}
        <header className="space-y-5 mb-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#268BFF]/30 bg-[#0B0B18] px-3 py-1 text-[#21D4FD]">
              <Calendar size={11} /> {project.timeline || "Completed"}
            </span>
            {project.article?.readingTime && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#191930] bg-[#0B0B18] px-3 py-1 text-[#A1A1B5]">
                <Clock size={11} className="text-[#8B5CF6]" /> {project.article.readingTime}
              </span>
            )}
            {project.featured && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-[#A78BFA]">
                <Sparkles size={11} /> Featured Build
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#F5F5FF] leading-tight font-sans">
            {project.title}
          </h1>

          <p className="text-sm md:text-base text-[#A1A1B5] leading-relaxed font-sans max-w-3xl">
            {project.description}
          </p>

          {/* Technology Badges */}
          <div className="flex flex-wrap gap-2 pt-1">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[#191930] bg-[#0B0B18] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5]"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Action Links */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {project.liveUrl && project.liveUrl !== "#" && (
              <Button variant="premium" asChild>
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
                  <ExternalLink size={14} /> Live Demo
                </a>
              </Button>
            )}
            <Button variant="outline" asChild>
              <a href={githubTarget} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
                <Github size={14} /> {githubLabel}
              </a>
            </Button>
          </div>
        </header>

        {/* Hero Screenshot Frame */}
        {project.image && (
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#191930] bg-[#0B0B18] shadow-[0_18px_50px_rgba(0,0,0,0.65)] mb-10">
            <Image
              src={project.image}
              alt={`${project.title} preview`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050509]/40 via-transparent to-transparent" />
          </div>
        )}

        {/* Key Metrics Strip */}
        {project.metrics && project.metrics.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
            {project.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-[#191930] bg-[#0B0B18] p-4 space-y-1"
              >
                <div className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1B5]">
                  {metric.label}
                </div>
                <div className="font-mono text-sm md:text-base font-bold text-[#21D4FD]">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            {/* Project Engineering Article */}
            {project.article && (
              <article className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 md:p-7 space-y-6">
                <div className="border-b border-[#191930] pb-4 space-y-2">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#21D4FD]">
                    <BookOpen size={13} /> Technical Case Study Article
                  </div>
                  {project.article.subtitle && (
                    <p className="text-xs md:text-sm text-[#E2E2F5] leading-relaxed font-sans">
                      {project.article.subtitle}
                    </p>
                  )}
                </div>

                <div className="space-y-6">
                  {project.article.sections.map((section) => (
                    <div key={section.heading} className="space-y-2.5">
                      <h2 className="text-sm md:text-base font-bold text-[#F5F5FF] font-sans">
                        {section.heading}
                      </h2>
                      <p className="text-xs md:text-sm text-[#A1A1B5] leading-relaxed font-sans">
                        {section.body}
                      </p>
                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="space-y-1.5 pt-1">
                          {section.bullets.map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2 text-xs text-[#A1A1B5] leading-relaxed font-sans">
                              <span className="text-[#8B5CF6] mt-1">•</span>
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* Key Features */}
            <section className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-4">
              <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#8B5CF6]">
                <Layers size={14} /> Key Capabilities &amp; Features
              </h2>
              <ul className="space-y-2.5">
                {project.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs md:text-sm text-[#A1A1B5] leading-relaxed font-sans">
                    <span className="text-[#21D4FD] mt-1">•</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Architecture & Engineering Challenge */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.architecture && (
                <section className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-2.5">
                  <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#268BFF]">
                    <Cpu size={13} /> System Architecture
                  </h2>
                  <p className="text-xs text-[#A1A1B5] leading-relaxed font-sans">
                    {project.architecture}
                  </p>
                </section>
              )}

              {project.challenges && (
                <section className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-2.5">
                  <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#8B5CF6]">
                    <Shield size={13} /> Engineering Challenge
                  </h2>
                  <p className="text-xs text-[#A1A1B5] leading-relaxed font-sans">
                    {project.challenges}
                  </p>
                </section>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Performance Metrics */}
            {project.performance && (
              <section className="rounded-2xl border border-[#268BFF]/30 bg-[#0B0B18] p-6 space-y-2.5 shadow-[0_0_28px_rgba(38,139,255,0.08)]">
                <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#21D4FD]">
                  Measured Performance
                </h2>
                <p className="text-xs md:text-sm text-[#F5F5FF]/90 leading-relaxed font-sans">
                  {project.performance}
                </p>
              </section>
            )}

            {/* Code Snippet */}
            {project.codeSnippet && (
              <section className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-3">
                <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#8B5CF6]">
                  <Code size={13} /> Implementation Highlight
                </h2>
                <pre className="p-4 rounded-xl bg-[#050509] text-[11px] text-[#E2E2F5] font-mono overflow-x-auto leading-relaxed border border-[#191930]">
                  <code>{project.codeSnippet}</code>
                </pre>
              </section>
            )}

            {/* Future Scope */}
            {project.futureImprovements && (
              <section className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 space-y-2.5">
                <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#8B5CF6]">
                  Future Roadmap
                </h2>
                <p className="text-xs text-[#A1A1B5] leading-relaxed font-sans">
                  {project.futureImprovements}
                </p>
              </section>
            )}
          </div>
        </div>

        {/* Previous / Next Project Navigation */}
        <nav
          aria-label="Project pagination"
          className="mt-14 pt-8 border-t border-[#191930] grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {prevProject ? (
            <Link
              href={`/projects/${prevProject.id}`}
              className="group rounded-xl border border-[#191930] bg-[#0B0B18] p-4 hover:border-[#8B5CF6]/45 transition-colors flex flex-col gap-1"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5] inline-flex items-center gap-1.5 group-hover:text-[#21D4FD] transition-colors">
                <ArrowLeft size={12} /> Previous Project
              </span>
              <span className="text-xs font-bold text-[#F5F5FF] line-clamp-1">
                {prevProject.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              href={`/projects/${nextProject.id}`}
              className="group rounded-xl border border-[#191930] bg-[#0B0B18] p-4 hover:border-[#8B5CF6]/45 transition-colors flex flex-col items-end text-right gap-1"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5] inline-flex items-center gap-1.5 group-hover:text-[#21D4FD] transition-colors">
                Next Project <ArrowRight size={12} />
              </span>
              <span className="text-xs font-bold text-[#F5F5FF] line-clamp-1">
                {nextProject.title}
              </span>
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
