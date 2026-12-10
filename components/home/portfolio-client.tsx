"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Navbar from "@/components/navbar/navbar";
import Hero from "@/components/hero/hero";
import About from "@/components/about/about";
import Footer from "@/components/footer/footer";
import CustomCursor from "@/components/cursor/cursor";
import ParticlesBackground from "@/components/particles/particles";
import Terminal from "@/components/terminal/terminal";
import Chatbot from "@/components/shared/chatbot";
import type { AchievementItem, EducationItem, PublicProfile } from "@/lib/db/portfolio";
import type { SkillItem } from "@/components/skills/skills";
import type { BlogPost, Certificate, Experience as ExperienceItem, Project } from "@/types";

// Dynamic Section Skeleton Loader
const SectionSkeleton = () => (
  <div className="w-full py-24 bg-bg-primary border-b border-border-primary flex items-center justify-center">
    <div className="max-w-md w-full space-y-4 px-6 animate-pulse">
      <div className="h-4 bg-bg-secondary rounded w-1/4 mx-auto" />
      <div className="h-8 bg-bg-secondary rounded w-1/2 mx-auto" />
      <div className="h-2 bg-bg-secondary rounded w-12 mx-auto mt-2" />
      <div className="h-32 bg-bg-secondary rounded-[20px] w-full mt-8" />
    </div>
  </div>
);

const Education = dynamic(() => import("@/components/education/education"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Skills = dynamic(() => import("@/components/skills/skills"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Projects = dynamic(() => import("@/components/projects/projects"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Achievements = dynamic(() => import("@/components/achievements/achievements"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Experience = dynamic(() => import("@/components/experience/experience"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Services = dynamic(() => import("@/components/services/services"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Certificates = dynamic(() => import("@/components/certificates/certificates"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Testimonials = dynamic(() => import("@/components/testimonials/testimonials"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Blog = dynamic(() => import("@/components/blog/blog"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Contact = dynamic(() => import("@/components/contact/contact"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});

interface PortfolioClientProps {
  profile: PublicProfile;
  skills: SkillItem[];
  projects: Project[];
  education: EducationItem[];
  experience: ExperienceItem[];
  achievements: AchievementItem[];
  certificates: Certificate[];
  blogPosts: BlogPost[];
}

export default function PortfolioClient({
  profile,
  skills,
  projects,
  education,
  experience,
  achievements,
  certificates,
  blogPosts,
}: PortfolioClientProps) {
  const [terminalOpen, setTerminalOpen] = useState(false);

  return (
    <>
      <CustomCursor />
      <ParticlesBackground />
      <Chatbot />

      <Navbar onTerminalToggle={() => setTerminalOpen(!terminalOpen)} />

      <main id="main-content" className="relative z-10">
        <Hero profile={profile} />
        <About
          profile={profile}
          projectsCount={projects.length}
          certificatesCount={certificates.length}
        />
        <Education initialEducation={education} />
        <Skills initialSkills={skills} />
        <Projects initialProjects={projects} githubUrl={profile.github_url} />
        <Achievements initialAchievements={achievements} />
        <Experience initialExperience={experience} />
        <Services />
        <Certificates initialCertificates={certificates} />
        <Testimonials />
        <Blog initialPosts={blogPosts} />
        <Contact profile={profile} />
        <Footer profile={profile} />
      </main>

      <Terminal isOpen={terminalOpen} onClose={() => setTerminalOpen(false)} />
    </>
  );
}
