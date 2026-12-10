"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowDown, Mail, FileText, MapPin, GraduationCap, Code2 } from "lucide-react";
import { FaGithub as Github, FaLinkedin as Linkedin, FaXTwitter as Twitter } from "react-icons/fa6";
import { SOCIAL_LINKS } from "@/constants";
import { Button } from "@/components/ui/button";
import type { PublicProfile } from "@/lib/db/portfolio";

import IdentitySwitcher from "@/components/identity/IdentitySwitcher";

const Canvas3D = dynamic(() => import("./canvas-3d"), { ssr: false });

const TYPEWRITER_TITLES = [
  "Full Stack Web Developer",
  "Next.js & MERN Engineer",
  "React & TypeScript Developer",
  "AI/ML & Computer Vision Builder",
  "Software Engineer",
] as const;

export default function Hero({ profile }: { profile?: PublicProfile }) {
  const [titleIdx, setTitleIdx] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const displayName = profile?.full_name || "Yuvraj Soni";
  const displayBio =
    profile?.short_bio ||
    "Full Stack Web Developer & B.Tech CSE (AI/ML) student at VIT Bhopal, crafting scalable web applications with React, Next.js, Node.js, and TypeScript—alongside deep learning and computer vision systems.";
  const availability = profile?.availability_status || "Open To Work";
  const location = profile?.location || "Bhopal, India";
  const githubUrl = profile?.github_url || SOCIAL_LINKS.github;
  const linkedinUrl = profile?.linkedin_url || SOCIAL_LINKS.linkedin;
  const leetcodeUrl = profile?.leetcode_url || SOCIAL_LINKS.leetcode;
  const twitterUrl = profile?.twitter_url || SOCIAL_LINKS.twitter;
  const emailAddress = profile?.email || SOCIAL_LINKS.email;
  const resumeUrl = profile?.resume_url || "/resume.pdf";
  const profileImageUrl = profile?.profile_image_url || "/images/yuvraj-profile.jpeg";

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const earthParallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const orbitalRotate = useTransform(scrollYProgress, [0, 1], [0, 8]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTitleIdx((prev) => (prev + 1) % TYPEWRITER_TITLES.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const handleScrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({
        top: el.offsetTop - 80,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#050509] px-6 pt-24 pb-24 select-none"
    >
      {/* Existing Animated 3D Starfield */}
      <Canvas3D />

      {/* Subtle Purple & Blue Ambient Space Glows */}
      <div className="absolute top-[22%] left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-[420px] w-[520px] rounded-full bg-[#8B5CF6]/12 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[18%] left-[18%] -z-10 h-64 w-64 rounded-full bg-[#8B5CF6]/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[16%] right-[18%] -z-10 h-72 w-72 rounded-full bg-[#268BFF]/12 blur-[120px] pointer-events-none" />

      {/* Cinematic Earth-at-Night Horizon Backdrop (Lower Hero) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[56vh] min-h-[340px] max-h-[620px] overflow-hidden">
        {/* Atmospheric Rim Glow Animation */}
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  opacity: [0.55, 0.85, 0.55],
                  scale: [1, 1.03, 1],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : { repeat: Infinity, duration: 7, ease: "easeInOut" }
          }
          className="absolute inset-x-0 bottom-[18%] mx-auto h-52 w-[92%] max-w-5xl rounded-full bg-gradient-to-r from-[#8B5CF6]/25 via-[#268BFF]/35 to-[#21D4FD]/25 blur-[75px]"
        />

        {/* Restrained Orbital Trajectory Arc & Subtle Movement */}
        <motion.div
          style={shouldReduceMotion ? undefined : { rotate: orbitalRotate }}
          className="absolute inset-x-0 bottom-[10%] mx-auto h-[420px] w-[1100px] max-w-[140vw] opacity-45"
        >
          <svg
            viewBox="0 0 1100 420"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="orbital-arc-grad" x1="15%" y1="80%" x2="88%" y2="15%">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
                <stop offset="45%" stopColor="#268BFF" stopOpacity="0.4" />
                <stop offset="75%" stopColor="#21D4FD" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#21D4FD" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 80 340 Q 560 40 1020 260"
              stroke="url(#orbital-arc-grad)"
              strokeWidth="1.25"
            />
            {!shouldReduceMotion && (
              <motion.circle
                r="3"
                fill="#21D4FD"
                initial={{ cx: 640, cy: 148, opacity: 0.4 }}
                animate={{
                  cx: [620, 740, 840],
                  cy: [152, 162, 186],
                  opacity: [0.25, 0.9, 0.25],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 14,
                  ease: "easeInOut",
                }}
              />
            )}
          </svg>
        </motion.div>

        {/* Earth-at-Night Parallax Layer */}
        <motion.div
          style={shouldReduceMotion ? undefined : { y: earthParallaxY }}
          className="relative h-[112%] w-full -top-[4%]"
        >
          <Image
            src="/images/earth-horizon.webp"
            alt="Earth horizon from orbit at night"
            fill
            priority
            sizes="100vw"
            quality={90}
            className="object-cover object-[50%_62%] opacity-85"
          />
          {/* Top edge space blend so stars & text stay crystal clear */}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#050509] via-[#050509]/75 to-transparent" />
          {/* Side edge subtle blend */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_65%,transparent_45%,rgba(5,5,9,0.75)_100%)]" />
          {/* Bottom transition seamlessly into #050509 About section */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050509] via-[#050509]/75 to-transparent" />
        </motion.div>
      </div>

      {/* Subtle legibility scrim behind hero copy */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_50%_40%,rgba(5,5,9,0.72)_0%,rgba(5,5,9,0.34)_52%,transparent_78%)]" />

      {/* Centered Hero Content */}
      <div className="relative z-10 mx-auto max-w-4xl text-center flex flex-col items-center gap-5">
        {/* Animated Developer Identity */}
        <IdentitySwitcher imageUrl={profileImageUrl} name={displayName} />

        {/* Status & Education Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span className="rounded-full border border-[#268BFF]/35 bg-[#0B0B18]/85 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F5FF] flex items-center gap-2 shadow-[0_0_20px_rgba(38,139,255,0.12)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#21D4FD] animate-pulse shadow-[0_0_8px_#21D4FD]" />
            {availability}
          </span>
          <span className="rounded-full border border-[#8B5CF6]/35 bg-[#0B0B18]/85 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A78BFA] flex items-center gap-1.5">
            <GraduationCap size={11} className="text-[#8B5CF6]" />
            B.Tech CSE (AI/ML) • VIT Bhopal
          </span>
        </div>

        {/* Prominent Personal Name (instant LCP, no opacity:0 hide) */}
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight text-[#F5F5FF] font-sans leading-[1.08] select-text drop-shadow-[0_4px_24px_rgba(5,5,9,0.9)]">
          {displayName}
        </h1>

        {/* Dynamic Typewriter Role (Full Stack Priority + AI/ML) */}
        <div className="h-8 flex items-center justify-center font-mono text-sm md:text-lg tracking-wider text-[#A1A1B5]">
          <AnimatePresence mode="wait">
            <motion.span
              key={titleIdx}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="bg-gradient-to-r from-[#8B5CF6] via-[#268BFF] to-[#21D4FD] bg-clip-text text-transparent font-semibold"
            >
              {TYPEWRITER_TITLES[titleIdx]}
            </motion.span>
          </AnimatePresence>
          {!shouldReduceMotion && (
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ repeat: Infinity, duration: 0.85 }}
              className="w-1.5 h-4 bg-[#21D4FD] ml-1.5 inline-block rounded-[1px]"
            />
          )}
        </div>

        {/* Education & Location Metadata */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] font-mono text-[#A1A1B5] uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <MapPin size={10} className="text-[#21D4FD]" /> {location}
          </span>
          <span className="text-[#8B5CF6]">•</span>
          <span>CGPA: 7.93</span>
          <span className="text-[#8B5CF6]">•</span>
          <span>Expected 2027</span>
        </div>

        {/* Refined Intro Bio (Full Stack First, AI/ML Supporting) */}
        <p className="max-w-xl text-xs md:text-sm text-[#A1A1B5] leading-relaxed font-sans drop-shadow-[0_2px_10px_rgba(5,5,9,0.95)]">
          {displayBio}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 mt-2 w-full sm:w-auto">
          <Button
            variant="premium"
            onClick={() => handleScrollToSection("projects")}
            className="w-full sm:w-auto px-6 h-11 cursor-pointer"
          >
            Explore Projects
          </Button>
          <Button
            variant="outline"
            onClick={() => handleScrollToSection("contact")}
            className="w-full sm:w-auto px-6 h-11 cursor-pointer backdrop-blur-sm"
          >
            Get In Touch
          </Button>
        </div>

        {/* Social Icons Links */}
        <div className="flex flex-wrap items-center justify-center gap-5 mt-3 rounded-full border border-[#191930]/80 bg-[#0B0B18]/75 px-5 py-2.5 backdrop-blur-sm">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#A1A1B5] hover:text-[#F5F5FF] transition-colors duration-200"
            title="GitHub"
            aria-label="GitHub"
          >
            <Github size={16} />
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#A1A1B5] hover:text-[#268BFF] transition-colors duration-200"
            title="LinkedIn"
            aria-label="LinkedIn"
          >
            <Linkedin size={16} />
          </a>
          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#A1A1B5] hover:text-[#21D4FD] transition-colors duration-200"
            title="LeetCode"
            aria-label="LeetCode"
          >
            <Code2 size={16} />
          </a>
          <a
            href={twitterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#A1A1B5] hover:text-[#8B5CF6] transition-colors duration-200"
            title="Twitter / X"
            aria-label="Twitter / X"
          >
            <Twitter size={16} />
          </a>
          <a
            href={`mailto:${emailAddress}`}
            className="text-[#A1A1B5] hover:text-[#21D4FD] transition-colors duration-200"
            title="Email"
            aria-label="Email"
          >
            <Mail size={16} />
          </a>
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#A1A1B5] hover:text-[#F5F5FF] transition-colors duration-200 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider border-l border-[#191930] pl-4"
            title="Download CV"
          >
            <FileText size={13} className="text-[#8B5CF6]" /> CV
          </a>
        </div>
      </div>

      {/* Mouse scroll indicator — cleanly spaced below social bar */}
      <button
        type="button"
        onClick={() => handleScrollToSection("about")}
        className="absolute bottom-5 left-1/2 -translate-x-1/2 cursor-pointer flex flex-col items-center gap-1.5 text-[#A1A1B5]/80 hover:text-[#21D4FD] transition-colors z-10"
        aria-label="Scroll to About section"
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.22em]">Scroll</span>
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
          transition={shouldReduceMotion ? undefined : { repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
        >
          <ArrowDown size={13} />
        </motion.div>
      </button>
    </section>
  );
}
