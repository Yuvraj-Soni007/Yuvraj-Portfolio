import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const seedProjects = [
  {
    slug: "proj-1",
    title: "CodeForge — Docker-Based Online Code Execution Platform",
    description:
      "Engineered a sandboxed online judge using isolated Docker containers to compile and execute code across 5+ programming languages. Built a scalable evaluation engine handling automated test-case suites, submission queues, and sub-second execution analytics.",
    liveUrl: "#",
    githubUrl: "#",
    tags: ["Docker", "React", "Node.js", "REST APIs", "Python"],
    features: [
      "Sandboxed execution across 5+ programming languages in isolated Docker containers",
      "Scalable evaluation engine with automated test-case suites and submission queues",
      "Sub-second execution analytics and real-time runtime telemetry",
      "100% Linux capability drop and strict resource limits for sandbox security hardening",
      "Submission history, verdict tracking, and leaderboard performance optimization",
    ],
    image: "/images/projects/codeforge.webp",
    timeline: "Jan 2026 – Mar 2026",
    architecture:
      "React Frontend → Node.js / REST API Gateway → Async Submission Queue → Isolated Docker Container Runtimes → Evaluation & Analytics Store.",
    challenges:
      "Preventing hostile submissions (infinite loops, fork bombs, disk exhaustion). Solved by dropping 100% Linux capabilities, setting strict PID limits, memory capping (256MB), and read-only container mounts.",
    performance:
      "Delivers sub-second execution analytics across automated test-case suites with isolated container sandboxing.",
    futureImprovements:
      "Support interactive stdin/stdout debugging streams via WebSockets and add native toolchains for Rust and Go.",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "proj-2",
    title: "ResumeAI — LLM-Powered Resume & Job Matching Engine",
    description:
      "Developed an AI resume analytics platform using Large Language Models to extract skills and evaluate candidate fit across 15+ metrics. Implemented semantic job-description matching and ATS scoring, boosting resume keyword alignment by up to 40%.",
    liveUrl: "#",
    githubUrl: "#",
    tags: ["Python", "LLMs", "NLP", "Flask", "React"],
    features: [
      "LLM-powered resume parsing and extraction evaluating candidate fit across 15+ metrics",
      "Semantic job-description matching and ATS scoring engine",
      "Boosted resume keyword alignment by up to 40% with targeted recommendations",
      "Multi-format resume upload support (PDF, DOCX)",
      "Interactive React analytics dashboard with real-time scoring breakdown",
    ],
    image: "/images/projects/resumeai.webp",
    timeline: "Nov 2025 – Dec 2025",
    architecture:
      "React Web Client → Flask REST API → Document Parser → LLM Extraction Pipeline → Semantic Vector Similarity & ATS Scoring Engine.",
    challenges:
      "Handling inconsistent multi-column resume layouts during text extraction. Solved by normalizing document blocks into structured markdown sections prior to LLM evaluation.",
    performance:
      "Evaluates candidate fit across 15+ structured metrics and boosts resume keyword alignment by up to 40%.",
    futureImprovements:
      "Add automated career roadmap generation recommending tailored projects and certifications for missing role skills.",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "proj-3",
    title: "Facial Expression Recognition — Real-Time Deep Learning Pipeline",
    description:
      "Trained a MobileNetV3 classification model on 35,887 facial images, achieving 94% validation accuracy across 7 emotion classes. Optimized the inference pipeline to reduce model training time by 25% and deliver real-time detection at 30 FPS.",
    liveUrl: "#",
    githubUrl: "#",
    tags: ["Python", "TensorFlow", "OpenCV", "MobileNetV3", "Deep Learning"],
    features: [
      "Trained MobileNetV3 on 35,887 facial images across 7 emotion classes",
      "Achieved 94% validation accuracy with regularized fine-tuning",
      "Reduced model training time by 25% via optimized preprocessing and pipeline tuning",
      "Real-time facial expression detection at 30 FPS using OpenCV",
    ],
    image: "/images/projects/facial-expression.webp",
    timeline: "Mar 2025 – Apr 2025",
    architecture:
      "Live Video Stream → OpenCV Face Detection → Preprocessed Frame Normalization → MobileNetV3 Classifier → Real-Time 30 FPS Emotion Overlay.",
    challenges:
      "Balancing high accuracy across 7 emotion classes with low-latency CPU inference. Solved by leveraging MobileNetV3 depthwise separable convolutions and streamlining frame preprocessing.",
    performance:
      "94% validation accuracy on 35,887 images, 25% faster training time, and steady real-time inference at 30 FPS.",
    futureImprovements:
      "Integrate temporal smoothing with lightweight sequence models to stabilize frame-by-frame expression transitions.",
    featured: true,
    sortOrder: 3,
  },
  {
    slug: "proj-4",
    title: "CrackVision — Computer Vision Pipeline",
    description:
      "Developed an end-to-end structural crack analysis pipeline using advanced computer vision techniques including Gabor Filters, LBP, GLCM, SIFT-HOG, GrabCut, and Watershed segmentation. Implements PCA/LDA feature reduction with SVM classification and stereo-vision depth estimation for automated crack severity assessment.",
    liveUrl: "#",
    githubUrl: "#",
    tags: ["Python", "OpenCV", "NumPy", "SVM", "Computer Vision"],
    features: [
      "Gabor Filters, LBP, GLCM, and SIFT-HOG feature extraction",
      "GrabCut and Watershed segmentation techniques",
      "PCA/LDA dimensionality reduction with SVM classification",
      "Stereo-vision depth estimation for severity assessment",
      "End-to-end automated crack analysis pipeline",
    ],
    image: "/images/projects/crackvision.webp",
    timeline: "Sep 2025 – Oct 2025",
    architecture:
      "Image Preprocessing Pipeline → Feature Extraction Cascade (Gabor + LBP + GLCM) → PCA Dimension Reduction → SVM Classifier → Stereo Disparity Depth Engine.",
    challenges:
      "Shadows, moisture, and dust mimicking concrete cracks. Solved by combining edge detectors with color segmentation (GrabCut) and texture analysis to filter false positives.",
    performance:
      "Detects structural defects with 91.4% classification accuracy. Stereo depth estimation achieves sub-millimeter precision on crack width measurements.",
    futureImprovements:
      "Port feature extraction layers to C++ for GPU acceleration on UAV inspection feeds.",
    featured: true,
    sortOrder: 4,
  },
  {
    slug: "proj-5",
    title: "Professional Portfolio & Developer Showcase",
    description:
      "Designed and deployed a responsive portfolio website showcasing technical projects, certifications, blogs, and software engineering experience. Built with Next.js App Router, Three.js, Framer Motion, and an interactive AI assistant.",
    liveUrl: "#",
    githubUrl: "#",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Three.js"],
    features: [
      "Next.js App Router with TypeScript and Tailwind CSS v4",
      "Interactive 3D particle sphere and Earth-at-night parallax hero",
      "Lazy-loaded sections, custom terminal CLI, live LeetCode stats, and AI assistant",
      "SEO optimized with Schema.org JSON-LD, dynamic sitemap, and dedicated case-study routes",
    ],
    image: "/images/projects/portfolio.webp",
    timeline: "Ongoing",
    featured: false,
    sortOrder: 5,
  },
  {
    slug: "proj-6",
    title: "Sudoku Solver — Deep Reinforcement Learning",
    description:
      "Modeled Sudoku as a Markov Decision Process and trained a Deep Q-Network (DQN) for optimal move selection. Applied reward shaping techniques to improve convergence stability and solution accuracy.",
    liveUrl: "#",
    githubUrl: "#",
    tags: ["Python", "TensorFlow", "DQN", "Reinforcement Learning"],
    features: [
      "Markov Decision Process (MDP) modeling for Sudoku",
      "Deep Q-Network (DQN) for optimal move selection",
      "Reward shaping for convergence stability",
      "Real-time solution visualization",
    ],
    image: "/images/projects/sudoku-rl.webp",
    timeline: "Jul 2025 – Aug 2025",
    featured: false,
    sortOrder: 6,
  },
  {
    slug: "proj-7",
    title: "Tomato Leaf Disease Detection — CNN + Full Stack",
    description:
      "Built a CNN-based disease classification model for real-time tomato leaf diagnosis. Integrated Flask REST APIs with React frontend for image upload, prediction, and confidence scoring.",
    liveUrl: "#",
    githubUrl: "#",
    tags: ["Python", "TensorFlow", "CNN", "Flask", "React"],
    features: [
      "CNN-based disease classification model",
      "Flask REST API for real-time predictions",
      "React frontend with image upload and drag-drop",
      "Confidence scoring and disease identification",
    ],
    image: "/images/projects/tomato-leaf.webp",
    timeline: "May 2025 – Jun 2025",
    featured: false,
    sortOrder: 7,
  },
  {
    slug: "proj-8",
    title: "ShopBot Diva — E-Commerce Web Application",
    description:
      "Developed a full-stack e-commerce platform with category-based browsing, search, and filtering. Supported 500+ concurrent users and improved application performance by 35%.",
    liveUrl: "#",
    githubUrl: "#",
    tags: ["React", "Node.js", "MongoDB", "Express", "MERN"],
    features: [
      "Full-stack MERN e-commerce platform",
      "Category-based browsing, search, and filtering",
      "500+ concurrent user support",
      "35% application performance improvement",
    ],
    image: "/images/projects/shopbot-diva.webp",
    timeline: "Jan 2025 – Feb 2025",
    featured: false,
    sortOrder: 8,
  },
];

const seedBlogs = [
  {
    slug: "building-scalable-ai-pipelines",
    title: "Building Scalable AI Pipelines with Next.js & PyTorch",
    summary:
      "How to decouple Next.js API gateways from Python inference workers for low-latency ML pipelines—covering tensor preprocessing, embedding caching, and container isolation.",
    content:
      "## Why Decouple Next.js from PyTorch Workers\n\nModern AI web applications combine fast, interactive React UIs with heavy tensor computation. Separating Next.js BFF APIs from Python inference workers keeps model weights warm and latency predictable.",
    published: true,
    tags: ["AI", "Next.js", "PyTorch", "Architecture"],
    readingTime: "7 min read",
  },
  {
    slug: "tailwind-css-v4-style-engineering",
    title: "Tailwind CSS v4: The Future of Style Engineering",
    summary:
      "A practical breakdown of Tailwind CSS v4's CSS-first @theme inline architecture, zero-runtime design tokens, Oxide engine speed, and dark-space UI ergonomics.",
    content:
      "## The Shift to CSS-First Design Systems\n\nTailwind CSS v4 unifies CSS custom properties and utility generation using @theme inline and the Rust-powered Oxide parser.",
    published: true,
    tags: ["CSS", "Tailwind v4", "Design Systems", "Next.js"],
    readingTime: "6 min read",
  },
];

const seedCertificates = [
  {
    slug: "cert-1",
    title: "Oracle Java Foundations Associate",
    organization: "Oracle",
    date: "2025",
    category: "Core CS & Programming",
    summary:
      "Certified mastery of Java object-oriented programming, JVM fundamentals, exception handling, and core standard libraries.",
    skills: ["Java", "OOP", "JVM & Core APIs"],
    credentialUrl: "#",
  },
  {
    slug: "cert-2",
    title: "MERN Full Stack Certification",
    organization: "Ethnus",
    date: "2025",
    category: "Full Stack Web",
    summary:
      "End-to-end full-stack web engineering covering MongoDB data modeling, Express.js REST APIs, React UI architecture, and Node.js runtimes.",
    skills: ["MongoDB", "Express.js", "React", "Node.js"],
    credentialUrl: "#",
  },
  {
    slug: "cert-3",
    title: "Applied Machine Learning in Python",
    organization: "University of Michigan",
    date: "2025",
    category: "AI & Machine Learning",
    summary:
      "Supervised and unsupervised ML workflows in Scikit-Learn including model selection, cross-validation, regularization, and feature evaluation.",
    skills: ["Scikit-Learn", "Python", "Model Evaluation"],
    credentialUrl: "#",
  },
  {
    slug: "cert-4",
    title: "Gen AI Academy",
    organization: "Google Cloud",
    date: "2026",
    category: "AI & Cloud",
    summary:
      "Hands-on training in generative AI foundations, prompt engineering, multimodal models, and building production-ready LLM workflows on Google Cloud.",
    skills: ["Generative AI", "LLMs", "Google Cloud"],
    credentialUrl: "#",
  },
  {
    slug: "cert-5",
    title: "Graph Theory Programming Camp",
    organization: "AlgoUniversity",
    date: "2025",
    category: "Algorithms & DSA",
    summary:
      "Intensive algorithmic problem-solving covering graph traversals, shortest paths, spanning trees, network flow, and dynamic programming on trees.",
    skills: ["Graph Algorithms", "Competitive Programming", "DSA"],
    credentialUrl: "#",
  },
  {
    slug: "cert-6",
    title: "Google IT Support Professional Certificate",
    organization: "Google",
    date: "2026",
    category: "Systems & IT",
    summary:
      "Foundational infrastructure skills across Linux administration, TCP/IP networking, DNS, system troubleshooting, and security fundamentals.",
    skills: ["Linux", "Networking", "System Administration"],
    credentialUrl: "#",
  },
  {
    slug: "cert-7",
    title: "Russian as a Foreign Language",
    organization: "Synergy University",
    date: "2024",
    category: "Language & Communication",
    summary:
      "Structured academic coursework in Russian grammar, reading comprehension, and cross-cultural communication.",
    skills: ["Russian Language", "Cross-Cultural Communication"],
    credentialUrl: "#",
  },
];

async function main() {
  for (const project of seedProjects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: project,
      create: project,
    });
  }

  for (const post of seedBlogs) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: post,
      create: post,
    });
  }

  for (const cert of seedCertificates) {
    await prisma.certificate.upsert({
      where: { slug: cert.slug },
      update: cert,
      create: cert,
    });
  }

  console.log(
    `Seeded ${seedProjects.length} projects, ${seedBlogs.length} blog posts, and ${seedCertificates.length} certificates.`
  );
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
