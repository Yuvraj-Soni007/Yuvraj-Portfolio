import type { Metadata } from "next";
import { inter, outfit, firaCode } from "./fonts";
import { defaultMetadata, siteConfig } from "./metadata";
import { Providers } from "./providers";
import AnalyticsTracker from "@/components/shared/analytics-tracker";
import "./globals.css";

export const metadata: Metadata = defaultMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteConfig.url}/#person`,
        name: "Yuvraj Soni",
        jobTitle: "Full Stack Web Developer & AI/ML Engineer",
        url: siteConfig.url,
        email: `mailto:${siteConfig.links.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bhopal",
          addressRegion: "Madhya Pradesh",
          addressCountry: "IN",
        },
        sameAs: [
          siteConfig.links.github,
          siteConfig.links.linkedin,
          siteConfig.links.leetcode,
          siteConfig.links.twitter,
        ],
        alumniOf: {
          "@type": "EducationalOrganization",
          name: "Vellore Institute of Technology, Bhopal",
          sameAs: "https://vitbhopal.ac.in",
        },
        knowsAbout: [
          "Full Stack Web Development",
          "React",
          "Next.js",
          "TypeScript",
          "Node.js",
          "Artificial Intelligence",
          "Machine Learning",
          "Computer Vision",
          "Deep Learning",
          "Docker",
          "Python",
          "TensorFlow",
          "PyTorch",
          "OpenCV",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: "Yuvraj Soni Portfolio",
        description: siteConfig.description,
        publisher: { "@id": `${siteConfig.url}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteConfig.url}/#profilepage`,
        url: siteConfig.url,
        name: siteConfig.name,
        mainEntity: { "@id": `${siteConfig.url}/#person` },
        isPartOf: { "@id": `${siteConfig.url}/#website` },
      },
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} ${firaCode.variable} dark antialiased`}
    >
      <body className="min-h-screen bg-background text-foreground font-sans selection:bg-purple-500/30 selection:text-purple-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-[#8B5CF6] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-white"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
        <Providers>
          <AnalyticsTracker />
          {children}
        </Providers>
      </body>
    </html>
  );
}
