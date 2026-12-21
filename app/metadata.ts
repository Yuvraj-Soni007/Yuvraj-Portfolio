import { Metadata } from "next";

export const siteConfig = {
  name: "Yuvraj Soni | Full Stack Web Developer & AI/ML Engineer",
  description:
    "Portfolio of Yuvraj Soni — Full Stack Web Developer & B.Tech CSE (AI/ML) student at VIT Bhopal (CGPA: 7.93). Building scalable web apps with Next.js, React, Node.js, and TypeScript alongside deep learning and computer vision systems.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ogImage: "/og-image.png",
  links: {
    twitter: "https://x.com/The_YuvrajSoni",
    github: "https://github.com/Yuvraj-Soni007",
    linkedin: "https://www.linkedin.com/in/yuvraj-soni007/",
    leetcode: "https://leetcode.com/u/xDRi7ZBOEQ/",
    email: "soniyuvi0987@gmail.com",
  },
};

export const defaultMetadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | Yuvraj Soni`,
  },
  description: siteConfig.description,
  keywords: [
    "Yuvraj Soni",
    "Full Stack Web Developer",
    "Next.js Developer",
    "React Developer",
    "MERN Stack Developer",
    "AI/ML Engineer",
    "Computer Vision",
    "Deep Learning",
    "VIT Bhopal",
    "React Native",
    "TypeScript",
    "Node.js",
    "Python",
    "TensorFlow",
    "PyTorch",
    "Docker",
  ],
  authors: [{ name: "Yuvraj Soni", url: siteConfig.links.github }],
  creator: "Yuvraj Soni",
  publisher: "Yuvraj Soni",
  category: "technology",
  metadataBase: new URL(siteConfig.url),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: "Yuvraj Soni Portfolio",
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: "@The_YuvrajSoni",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};
