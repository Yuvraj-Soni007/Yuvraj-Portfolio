import PortfolioClient from "@/components/home/portfolio-client";
import {
  getCertificatesList,
  getEducationList,
  getExperienceList,
  getPublicProfile,
  getPublishedAchievements,
  getPublishedBlogPosts,
  getPublishedProjects,
  getVisibleSkills,
} from "@/lib/db/portfolio";

export const revalidate = 60;

export default async function HomePage() {
  const [
    profile,
    skills,
    projects,
    education,
    experience,
    achievements,
    certificates,
    blogPosts,
  ] = await Promise.all([
    getPublicProfile(),
    getVisibleSkills(),
    getPublishedProjects(),
    getEducationList(),
    getExperienceList(),
    getPublishedAchievements(),
    getCertificatesList(),
    getPublishedBlogPosts(),
  ]);

  return (
    <PortfolioClient
      profile={profile}
      skills={skills}
      projects={projects}
      education={education}
      experience={experience}
      achievements={achievements}
      certificates={certificates}
      blogPosts={blogPosts}
    />
  );
}
