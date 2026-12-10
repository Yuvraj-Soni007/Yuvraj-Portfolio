import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { getBlogPostBySlug, getPublishedBlogPosts } from "@/lib/db/portfolio";
import { parseMarkdown } from "@/lib/markdown";
import { siteConfig } from "@/app/metadata";

export const revalidate = 60;

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getPublishedBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    return { title: "Article Not Found" };
  }

  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      url: `${siteConfig.url}/blog/${post.slug}`,
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt,
      authors: ["Yuvraj Soni"],
      tags: post.tags,
    },
  };
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: post.title,
        description: post.summary,
        datePublished: post.createdAt,
        dateModified: post.updatedAt,
        author: {
          "@type": "Person",
          name: "Yuvraj Soni",
          url: siteConfig.url,
        },
        keywords: post.tags.join(", "),
        mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${siteConfig.url}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: `${siteConfig.url}/blog/${post.slug}` },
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

      <div className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_50%_0%,rgba(139,92,246,0.12)_0%,rgba(38,139,255,0.08)_45%,transparent_75%)]" />

      <article className="relative z-10 mx-auto max-w-3xl px-6 pt-12 md:pt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#191930] pb-6 mb-10">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A1A1B5] hover:text-[#21D4FD] transition-colors"
          >
            <ArrowLeft size={14} /> All Technical Articles
          </Link>
          <Link
            href="/#blog"
            className="font-mono text-[10px] uppercase tracking-wider text-[#8B5CF6] hover:text-[#21D4FD] transition-colors"
          >
            Portfolio Home
          </Link>
        </div>

        <header className="space-y-4 border-b border-[#191930] pb-8 mb-8">
          <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={11} className="text-[#21D4FD]" />
              {new Date(post.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={11} className="text-[#8B5CF6]" />
              {post.readingTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#F5F5FF] leading-tight">
            {post.title}
          </h1>

          <p className="text-sm text-[#A1A1B5] leading-relaxed">{post.summary}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#0B0B18] border border-[#191930] px-2.5 py-1 font-mono text-[10px] text-[#A1A1B5]"
              >
                {tag}
              </span>
            ))}
          </div>
        </header>

        <div
          className="space-y-3"
          dangerouslySetInnerHTML={{ __html: parseMarkdown(post.content) }}
        />
      </article>
    </main>
  );
}
