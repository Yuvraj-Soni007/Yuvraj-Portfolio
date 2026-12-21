"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { technicalArticles } from "@/data/articles";
import { parseMarkdown } from "@/lib/markdown";
import { BlogPost } from "@/types";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Search, Calendar, Clock, BookOpen, X, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

async function fetchBlogs(): Promise<BlogPost[]> {
  const { data } = await apiClient.get<BlogPost[]>("/blog");
  return data;
}

export default function Blog({ initialPosts = technicalArticles }: { initialPosts?: BlogPost[] }) {
  const { data: posts = initialPosts, isLoading } = useQuery({
    queryKey: ["blogs"],
    queryFn: fetchBlogs,
    initialData: initialPosts,
    refetchOnMount: false,
    retry: 1,
    staleTime: 1000 * 60 * 10,
  });

  const [activeTag, setActiveTag] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    if (!selectedPost) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPost(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPost]);

  // Extract all unique tags
  const allTags = ["All", ...Array.from(new Set(posts.flatMap((p) => p.tags)))];

  const filteredPosts = posts.filter((post) => {
    const matchesTag = activeTag === "All" || post.tags.includes(activeTag);
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTag && matchesSearch;
  });

  return (
    <section id="blog" className="py-24 bg-bg-secondary border-y border-border-primary">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-14 flex flex-col md:flex-row md:items-end justify-between gap-4 text-center md:text-left">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
              08_publications
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
              Technical Insights
            </h2>
            <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto md:mx-0" />
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 self-center md:self-auto font-mono text-[10px] uppercase tracking-wider text-[#21D4FD] hover:text-[#F5F5FF] transition-colors"
          >
            All Articles Index <ExternalLink size={11} />
          </Link>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 select-none">
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={cn(
                  "px-4 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider border cursor-pointer transition-all duration-300",
                  activeTag === tag
                    ? "bg-brand-primary border-brand-primary text-white hover:scale-[1.03] shadow-sm"
                    : "bg-bg-card border-border-primary text-text-body dark:text-zinc-400 hover:text-brand-primary hover:border-brand-accent-light hover:bg-brand-light/30"
                )}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-3 h-4 w-4 text-text-muted" />
            <Input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 border border-border-primary dark:border-zinc-800 bg-bg-card/50 dark:bg-zinc-950/50"
            />
          </div>
        </div>

        {/* Blog Post cards */}
        {isLoading ? (
          <div className="text-center font-mono text-zinc-500 py-12">
            Retrieving article streams...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="cursor-pointer group"
              >
                <Card className="h-full flex flex-col justify-between bg-bg-card border border-border-primary rounded-[20px] shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                  <CardHeader className="p-6 pb-2">
                    <div className="flex items-center gap-4 font-mono text-[9px] text-text-muted uppercase select-none">
                      <span className="flex items-center gap-1">
                        <Calendar size={10} />
                        {new Date(post.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {post.readingTime}
                      </span>
                    </div>
                    <CardTitle className="text-text-secondary dark:text-zinc-100 group-hover:text-brand-primary dark:group-hover:text-purple-400 transition-colors mt-2 text-base">
                      {post.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="p-6 pt-2 flex flex-col gap-4">
                    <p className="text-xs text-[#A1A1B5] leading-relaxed font-sans">
                      {post.summary}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-[#050509] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#A1A1B5]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#21D4FD] uppercase font-semibold mt-1 group-hover:translate-x-1 transition-transform duration-200 select-none">
                      <BookOpen size={11} /> Read Full Article
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        )}

        {/* Blog Reading Modal Popup */}
        <AnimatePresence>
          {selectedPost && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPost(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={selectedPost.title}
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                transition={{ type: "spring", duration: 0.4 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-[20px] border border-[#191930] bg-[#0B0B18] p-6 md:p-10 shadow-lg relative"
              >
                {/* Close Button */}
                <button
                  type="button"
                  aria-label="Close article"
                  onClick={() => setSelectedPost(null)}
                  className="absolute right-4 top-4 text-[#A1A1B5] hover:text-[#F5F5FF] transition-colors cursor-pointer h-8 w-8 flex items-center justify-center border border-[#191930] hover:border-[#8B5CF6]/50 rounded-lg bg-[#050509]"
                >
                  <X size={14} />
                </button>

                {/* Article Header */}
                <div className="border-b border-divider dark:border-zinc-900 pb-6 mb-6">
                  <div className="flex items-center justify-between gap-4 font-mono text-[9px] text-text-muted uppercase mb-3 pr-8">
                    <div className="flex items-center gap-4">
                      <span>
                        {new Date(selectedPost.createdAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span>{selectedPost.readingTime}</span>
                    </div>
                    <Link
                      href={`/blog/${selectedPost.slug}`}
                      className="inline-flex items-center gap-1 text-[#21D4FD] hover:text-[#F5F5FF] transition-colors"
                    >
                      Open Permalink <ExternalLink size={10} />
                    </Link>
                  </div>
                  <h1 className="text-xl md:text-2xl font-bold tracking-tight text-text-primary dark:text-white">
                    {selectedPost.title}
                  </h1>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {selectedPost.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-brand-light dark:bg-zinc-900 border border-brand-accent-light dark:border-zinc-800 px-2 py-0.5 font-mono text-[9px] text-brand-primary dark:text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Article Content Body (HTML parsed) */}
                <div
                  className="text-xs md:text-sm text-text-body dark:text-zinc-300 font-sans leading-relaxed space-y-4"
                  dangerouslySetInnerHTML={{ __html: parseMarkdown(selectedPost.content) }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
