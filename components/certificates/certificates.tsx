"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { certificatesData } from "@/data";
import { Card } from "@/components/ui/card";
import { ExternalLink, Calendar, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Certificate } from "@/types";

export default function Certificates({ initialCertificates = certificatesData }: { initialCertificates?: Certificate[] }) {
  const shouldReduceMotion = useReducedMotion();
  const [containerRef, isIntersecting] = useIntersectionObserver<HTMLElement>({ threshold: 0.1 });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: shouldReduceMotion ? 0 : 0.1 }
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
    <section id="certificates" className="py-24 bg-[#0B0B18] border-y border-[#191930]" ref={containerRef}>
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-14 text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
            06_credentials
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
            Certifications
          </h2>
          <p className="mt-3 text-xs md:text-sm text-[#A1A1B5] max-w-2xl mx-auto font-sans">
            {initialCertificates.length} verified industry and academic credentials across Software Engineering, Generative AI, Machine Learning, Algorithms, and Systems Infrastructure.
          </p>
          <div className="mt-3 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto" />
        </div>

        {/* Certificates Grid */}
        <motion.div
          variants={containerVariants}
          initial={shouldReduceMotion ? "visible" : "hidden"}
          animate={isIntersecting || shouldReduceMotion ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {initialCertificates.map((cert) => (
            <motion.div variants={itemVariants} key={cert.id} className="h-full">
              <Card className="h-full flex flex-col justify-between bg-[#050509]/85 border border-[#191930] rounded-2xl p-6 hover:-translate-y-1 hover:border-[#268BFF]/40 hover:shadow-[0_10px_28px_rgba(38,139,255,0.08)] transition-all duration-300">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#A78BFA]">
                      <Award size={10} /> {cert.category || "Credential"}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-[9px] text-[#A1A1B5]">
                      <Calendar size={10} className="text-[#21D4FD]" /> {cert.date}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#F5F5FF] leading-snug">
                      {cert.title}
                    </h3>
                    <div className="text-[10px] font-mono text-[#21D4FD] uppercase mt-1">
                      {cert.organization}
                    </div>
                  </div>

                  {cert.summary && (
                    <p className="text-xs text-[#A1A1B5] leading-relaxed font-sans">
                      {cert.summary}
                    </p>
                  )}

                  {cert.skills && cert.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cert.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded bg-[#0B0B18] border border-[#191930] px-2 py-0.5 font-mono text-[9px] text-[#A1A1B5]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {cert.credentialUrl && cert.credentialUrl !== "#" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1.5 cursor-pointer text-[9px] py-1 self-start mt-5 border-[#191930] hover:border-[#268BFF]/45"
                    onClick={() => window.open(cert.credentialUrl, "_blank")}
                  >
                    <ExternalLink size={11} /> Verification Link
                  </Button>
                )}
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
