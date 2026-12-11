export interface ProjectArticleSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  liveUrl: string;
  githubUrl?: string;
  tags: string[];
  domainCategory?: "Full-Stack" | "AI & ML" | "UI/UX & Frontend";
  image?: string;
  features: string[];
  screenshots?: string[];
  featured: boolean;
  flagship?: boolean;
  problemStatement?: string;
  architecture?: string;
  stackDecisions?: string;
  challenges?: string;
  performance?: string;
  futureImprovements?: string;
  codeSnippet?: string;
  timeline?: string;
  metrics?: ProjectMetric[];
  article?: {
    subtitle?: string;
    readingTime?: string;
    sections: ProjectArticleSection[];
  };
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  type: "Full-Time" | "Internship" | "Freelance";
  period: string;
  location?: string;
  responsibilities: string[];
  achievements: string[];
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  published: boolean;
  tags: string[];
  readingTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  role: string;
  company: string;
  review: string;
  rating: number;
  avatar?: string;
}

export interface Certificate {
  id: string;
  title: string;
  organization: string;
  date: string;
  category?: string;
  summary?: string;
  skills?: string[];
  imageUrl?: string;
  credentialUrl?: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string[];
}
