"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { servicesData } from "@/data";
import { Code, Cpu, Terminal, ShieldAlert } from "lucide-react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Code: Code,
  Cpu: Cpu,
  Terminal: Terminal,
};

export default function Services() {
  const shouldReduceMotion = useReducedMotion();
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLElement>({ threshold: 0.1 });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: shouldReduceMotion ? 0 : 0.12 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0 : 0.4, ease: "easeOut" as const }
    }
  };

  return (
    <section id="services" className="py-24 bg-[#050509]" ref={containerRef}>
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-14 text-center md:text-left">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
            05_offerings
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
            Technical Services
          </h2>
          <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto md:mx-0" />
        </div>

        {/* Services Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial={shouldReduceMotion ? "visible" : "hidden"}
          animate={isIntersecting || shouldReduceMotion ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {servicesData.map((service) => {
            // Retrieve dynamic icon fallback
            const Icon = ICON_MAP[service.icon] || ShieldAlert;

            return (
              <motion.div variants={itemVariants} key={service.id}>
                <Card className="h-full bg-bg-card border border-border-primary rounded-[20px] shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                  <CardHeader className="p-6 pb-2 flex flex-row items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light border border-brand-accent-light text-brand-primary dark:text-purple-400">
                      <Icon size={18} />
                    </div>
                    <CardTitle className="text-sm font-bold uppercase tracking-wider text-text-secondary dark:text-zinc-100 mt-1">
                      {service.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="p-6 pt-4 flex flex-col gap-4">
                    <p className="text-xs text-text-body dark:text-zinc-400 leading-relaxed font-sans">
                      {service.description}
                    </p>

                    {/* Features list bullet points */}
                    <div className="space-y-1.5 pt-2 border-t border-divider dark:border-zinc-900/60">
                      {service.features.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-text-body dark:text-zinc-400 font-sans">
                          <span className="text-brand-primary">•</span>
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
