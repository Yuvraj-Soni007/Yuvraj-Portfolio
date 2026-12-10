"use client";

import { SOCIAL_LINKS } from "@/constants";
import { Mail, ArrowUp, Code2 } from "lucide-react";
import { FaGithub as Github, FaLinkedin as Linkedin, FaXTwitter as Twitter } from "react-icons/fa6";
import type { PublicProfile } from "@/lib/db/portfolio";

export default function Footer({ profile }: { profile?: PublicProfile }) {
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentYear = new Date().getFullYear();
  const fullName = profile?.full_name || "Yuvraj Soni";
  const githubUrl = profile?.github_url || SOCIAL_LINKS.github;
  const linkedinUrl = profile?.linkedin_url || SOCIAL_LINKS.linkedin;
  const leetcodeUrl = profile?.leetcode_url || SOCIAL_LINKS.leetcode;
  const twitterUrl = profile?.twitter_url || SOCIAL_LINKS.twitter;
  const email = profile?.email || SOCIAL_LINKS.email;

  return (
    <footer className="relative border-t border-[#191930] bg-[#0B0B18] py-12 select-none">
      <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand Copyright */}
        <div className="flex flex-col items-center md:items-start gap-1 font-mono text-[10px] text-text-muted">
          <div>&copy; {currentYear} {fullName}. ALL RIGHTS RESERVED.</div>
          <div>BUILT WITH NEXT.JS, THREE.JS, & FRAMER MOTION.</div>
        </div>

        {/* Social Icons Links */}
        <div className="flex items-center gap-4">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-bg-card text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
            title="GitHub Profile"
          >
            <Github size={14} />
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-bg-card text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
            title="LinkedIn Profile"
          >
            <Linkedin size={14} />
          </a>
          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-bg-card text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
            title="LeetCode Profile"
          >
            <Code2 size={14} />
          </a>
          <a
            href={twitterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-bg-card text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
            title="Twitter X Profile"
          >
            <Twitter size={14} />
          </a>
          <a
            href={`mailto:${email}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-bg-card text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
            title="Send Email"
          >
            <Mail size={14} />
          </a>
        </div>

        {/* Back to top selector button */}
        <button
          onClick={handleScrollTop}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-bg-card text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm cursor-pointer"
          title="Scroll Back To Top"
          aria-label="Back To Top"
        >
          <ArrowUp size={14} />
        </button>
      </div>
    </footer>
  );
}
