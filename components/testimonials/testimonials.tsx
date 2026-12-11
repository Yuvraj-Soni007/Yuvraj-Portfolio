"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { testimonialsData } from "@/data";
import { ChevronLeft, ChevronRight, Award, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function Testimonials() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [containerRef] = useIntersectionObserver<HTMLElement>({ threshold: 0.15 });

  const nextTestimonial = () => {
    setActiveIdx((prev) => (prev + 1) % testimonialsData.length);
  };

  const prevTestimonial = () => {
    setActiveIdx((prev) => (prev - 1 + testimonialsData.length) % testimonialsData.length);
  };

  const current = testimonialsData[activeIdx];

  return (
    <section id="testimonials" className="py-24 bg-[#050509]" ref={containerRef}>
      <div className="mx-auto max-w-4xl px-6">
        {/* Section Heading */}
        <div className="mb-14 text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
            07_reviews
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
            Client Recommendations
          </h2>
          <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto" />
        </div>

        {/* Carousel box container */}
        <div className="relative min-h-[280px] flex flex-col justify-between rounded-[20px] border border-[#191930] bg-[#0B0B18] p-8 md:p-12 shadow-sm hover:border-[#8B5CF6]/35 transition-all duration-300">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIdx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-6"
            >
              {/* Star Ratings */}
              <div className="flex items-center gap-1 select-none">
                {Array.from({ length: current.rating }).map((_, idx) => (
                  <Star key={idx} size={14} className="fill-amber-500 text-amber-500" />
                ))}
              </div>

              {/* Review Text Quote */}
              <blockquote className="text-sm md:text-base text-text-body dark:text-zinc-300 italic font-sans leading-relaxed">
                "{current.review}"
              </blockquote>

              {/* Client Profile details */}
              <div className="flex items-center gap-4 border-t border-divider dark:border-zinc-900/60 pt-6">
                {current.avatar ? (
                  <Image
                    src={current.avatar}
                    alt={current.clientName}
                    width={40}
                    height={40}
                    className="rounded-full object-cover border border-border-primary dark:border-zinc-800"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#21D4FD]">
                    <Award size={18} />
                  </div>
                )}
                <div>
                  <h4 className="text-xs font-bold text-text-secondary dark:text-zinc-100 uppercase tracking-wider">
                    {current.clientName}
                  </h4>
                  <p className="text-[10px] font-mono text-text-muted uppercase mt-0.5">
                    {current.role} • <span className="text-brand-primary font-semibold">{current.company}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Slider Controllers */}
          <div className="flex items-center justify-end gap-3 mt-8 select-none">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-lg cursor-pointer"
              onClick={prevTestimonial}
              aria-label="Previous Review"
            >
              <ChevronLeft size={14} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-lg cursor-pointer"
              onClick={nextTestimonial}
              aria-label="Next Review"
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
