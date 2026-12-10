import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { getPublishedBlogPosts } from "@/lib/db/portfolio";
import { siteConfig } from "@/app/metadata";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Technical Insights & Engineering Articles",
  description:
    "In-depth technical articles by Yuvraj Soni covering scalable AI pipelines with Next.js & PyTorch, Tailwind CSS v4 architecture, and full-stack web engineering.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: `Technical Insights | ${siteConfig.name}`,
    description:
      "In-depth engineering articles on Next.js, PyTorch AI pipelines, and modern CSS architecture.",
    url: `${siteConfig.url}/blog`,
    type: "website",
  },
};

export default async function BlogIndexPage() {
  const posts = await getPublishedBlogPosts();
  return (
    <main className="min-h-screen bg-[#050509] text-[#F5F5FF] pb-24">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_50%_0%,rgba(139,92,246,0.12)_0%,rgba(38,139,255,0.08)_45%,transparent_75%)]" />

      <div className="relative z-10 mx-auto max-w-5xl px-6 pt-12 md:pt-16">
        <div className="flex items-center justify-between border-b border-[#191930] pb-6 mb-10">
          <Link
            href="/#blog"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A1A1B5] hover:text-[#21D4FD] transition-colors"
          >
            <ArrowLeft size={14} /> Back to Portfolio
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B5CF6]">
            08_publications
          </span>
        </div>

        <header className="space-y-3 mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#F5F5FF]">
            Technical Insights
          </h1>
          <p className="text-sm text-[#A1A1B5] max-w-2xl leading-relaxed">
            Architecture notes, production patterns, and engineering lessons from building full-stack web platforms and AI/ML pipelines.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 hover:-translate-y-1 hover:border-[#8B5CF6]/45 transition-all duration-300 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-4 font-mono text-[10px] text-[#A1A1B5] uppercase">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={11} className="text-[#21D4FD]" />
                    {new Date(post.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={11} className="text-[#8B5CF6]" />
                    {post.readingTime}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#F5F5FF] group-hover:text-[#21D4FD] transition-colors">
                  {post.title}
                </h2>

                <p className="text-xs md:text-sm text-[#A1A1B5] leading-relaxed">
                  {post.summary}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-[#050509] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#A1A1B5]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#21D4FD] group-hover:translate-x-1 transition-transform">
                Read Full Article <ArrowRight size={12} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
