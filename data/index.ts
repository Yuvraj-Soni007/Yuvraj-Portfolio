import { Project, Experience, Testimonial, Certificate, Service } from "@/types";

export const projectsData: Project[] = [
  {
    id: "proj-1",
    title: "CodeForge — Docker-Based Online Code Execution Platform",
    description:
      "Sandboxed multi-language code execution judge isolating untrusted submissions in ephemeral Docker containers with sub-second verdict analytics.",
    liveUrl: "",
    githubUrl: "",
    image: "/images/projects/codeforge.webp",
    tags: ["Docker", "React", "Node.js", "REST APIs", "Python"],
    domainCategory: "Full-Stack",
    features: [
      "Sandboxed execution across 5+ programming languages in isolated Docker containers",
      "Scalable evaluation engine with automated test-case suites and submission queues",
      "Sub-second execution analytics and real-time runtime telemetry",
      "100% Linux capability drop and strict resource limits for sandbox security hardening",
      "Submission history, verdict tracking, and leaderboard performance optimization"
    ],
    featured: true,
    flagship: true,
    problemStatement:
      "Executing arbitrary user-submitted code on shared application servers creates severe attack vectors (fork bombs, disk exhaustion, outbound SSRF, and noisy-neighbor CPU starvation) while naive synchronous execution blocks HTTP threads.",
    architecture:
      "React Frontend → Node.js / REST API Gateway → Async Submission Queue → Isolated Docker Container Runtimes → Evaluation & Analytics Store.",
    stackDecisions:
      "Chose ephemeral Docker containers with `--network none`, `--cap-drop ALL`, and cgroup memory/PID caps over OS-level subprocesses for kernel isolation, paired with an async Node.js queue to decouple request ingestion from worker execution.",
    challenges:
      "Preventing hostile submissions (infinite loops, fork bombs, disk exhaustion) by dropping 100% Linux capabilities, enforcing a 20-PID ceiling, capping memory at 256MB, and mounting read-only workspaces.",
    performance:
      "Evaluates multi-language submissions with sub-second verdict analytics across automated test-case suites inside isolated containers.",
    futureImprovements:
      "Support interactive stdin/stdout debugging streams via WebSockets and add native toolchains for Rust and Go.",
    codeSnippet: `// Hardening submission container execution
docker_run_args = [
    "docker", "run", "--rm",
    "--network", "none",
    "--cap-drop", "ALL",
    "--pids-limit", "20",
    "--memory", "256m",
    "--read-only",
    "-v", f"{submission_path}:/workspace:ro",
    "sandbox-runtime-image"
]`,
    timeline: "Jan 2026 – Mar 2026",
    metrics: [
      { label: "Languages Supported", value: "5+ Runtimes" },
      { label: "Memory Cap", value: "256 MB" },
      { label: "PID Limit", value: "20 Procs" },
      { label: "Sandbox Isolation", value: "--network none" }
    ],
    article: {
      subtitle: "Designing a hardened, multi-language remote code execution judge with Docker cgroups and asynchronous evaluation queues.",
      readingTime: "5 min read",
      sections: [
        {
          heading: "Why Container Isolation Matters for Online Judges",
          body: "Running untrusted user-submitted code on a shared host exposes the server to fork bombs, filesystem tampering, outbound network abuse, and memory exhaustion. CodeForge isolates every compilation and test-case run inside ephemeral Docker containers configured with zero network interfaces and stripped Linux kernel capabilities.",
          bullets: [
            "Disabled all networking via `--network none` so submissions cannot exfiltrate environment variables or probe internal services.",
            "Enforced `--cap-drop ALL`, `--pids-limit 20`, `--memory 256m`, and `--read-only` root filesystems with read-only mounted submission directories."
          ]
        },
        {
          heading: "Submission Queue & Evaluation Pipeline",
          body: "Instead of executing user code synchronously inside an HTTP request handler, CodeForge decouples submission ingestion from worker execution. The Node.js REST gateway validates payloads, enqueues evaluation jobs, and streams execution verdicts back to the React workspace.",
          bullets: [
            "Automated test-case runner compares stdout/stderr outputs against expected fixtures with strict timeout enforcement.",
            "Captures wall-clock execution time and container memory telemetry to surface sub-second analytics per test case."
          ]
        },
        {
          heading: "Key Engineering Takeaways",
          body: "Pre-warming base runtime images and separating compile steps from execution steps eliminates container startup bottlenecks while keeping multi-language support (Python, C++, Java, C, and JavaScript) modular and extensible."
        }
      ]
    }
  },
  {
    id: "proj-2",
    title: "ResumeAI — LLM-Powered Resume & Job Matching Engine",
    description:
      "AI resume analytics engine scoring 15+ ATS signals with semantic vector matching, boosting keyword alignment by up to 40%.",
    liveUrl: "",
    githubUrl: "",
    image: "/images/projects/resumeai.webp",
    tags: ["Python", "LLMs", "NLP", "Flask", "React"],
    domainCategory: "AI & ML",
    features: [
      "LLM-powered resume parsing and extraction evaluating candidate fit across 15+ metrics",
      "Semantic job-description matching and ATS scoring engine",
      "Boosted resume keyword alignment by up to 40% with targeted recommendations",
      "Multi-format resume upload support (PDF, DOCX)",
      "Interactive React analytics dashboard with real-time scoring breakdown"
    ],
    featured: true,
    flagship: true,
    problemStatement:
      "Applicants frequently fail automated ATS filters despite strong engineering backgrounds because multi-column PDF layouts scramble naive extractors and exact-string matchers miss semantic synonyms.",
    architecture:
      "React Web Client → Flask REST API → Document Parser → LLM Extraction Pipeline → Semantic Vector Similarity & ATS Scoring Engine.",
    stackDecisions:
      "Paired Python/Flask ML services with cosine vector embeddings and layout-aware markdown normalization instead of keyword regexes, isolating heavy NLP inference behind clean REST contracts consumed by React.",
    challenges:
      "Normalizing inconsistent multi-column resume PDFs into clean section hierarchies prior to LLM entity extraction to prevent cross-column text scrambling.",
    performance:
      "Scores candidate alignment across 15+ structured hiring metrics while increasing target keyword coverage by up to 40%.",
    futureImprovements:
      "Add automated career roadmap generation recommending tailored projects and certifications for missing role skills.",
    codeSnippet: `def compute_ats_score(resume_text, job_desc):
    # Vector embedding comparison using cosine similarity
    embeddings = model.encode([resume_text, job_desc])
    sim = cosine_similarity([embeddings[0]], [embeddings[1]])
    return int(sim[0][0] * 100)`,
    timeline: "Nov 2025 – Dec 2025",
    metrics: [
      { label: "Evaluation Metrics", value: "15+ Signals" },
      { label: "Alignment Boost", value: "Up to +40%" },
      { label: "File Formats", value: "PDF & DOCX" },
      { label: "Similarity Engine", value: "Cosine Vector" }
    ],
    article: {
      subtitle: "Combining layout-aware document parsing, LLM entity extraction, and vector cosine similarity to turn opaque ATS screening into actionable feedback.",
      readingTime: "5 min read",
      sections: [
        {
          heading: "Solving Multi-Column Resume Extraction",
          body: "Naive PDF text extractors scramble two-column resumes by reading horizontally across column boundaries. ResumeAI reconstructs reading order by grouping bounding-box blocks and normalizing sections (Experience, Skills, Education, Projects) into clean structured markdown before passing text downstream.",
          bullets: [
            "Supports both PDF and DOCX uploads through a unified Flask ingestion service.",
            "Preserves bullet hierarchy and date ranges so LLM extraction does not merge unrelated roles."
          ]
        },
        {
          heading: "15+ Metric Rubric & Semantic Matching",
          body: "Keyword matching alone misses valid synonyms (e.g., 'RESTful APIs' vs 'HTTP backend services'). ResumeAI pairs structured LLM extraction with embedding-based cosine similarity against target job descriptions.",
          bullets: [
            "Scores skill coverage, action-verb impact, quantified metrics density, formatting health, and role-keyword alignment.",
            "Surfaces missing high-value terms directly in the React analytics dashboard, improving keyword alignment by up to 40%."
          ]
        }
      ]
    }
  },
  {
    id: "proj-3",
    title: "Facial Expression Recognition — Real-Time Deep Learning Pipeline",
    description:
      "MobileNetV3 emotion classifier trained on 35,887 images achieving 94% validation accuracy at 30 FPS real-time OpenCV inference.",
    liveUrl: "",
    githubUrl: "",
    image: "/images/projects/facial-expression.webp",
    tags: ["Python", "TensorFlow", "OpenCV", "MobileNetV3", "Deep Learning"],
    domainCategory: "AI & ML",
    features: [
      "Trained MobileNetV3 on 35,887 facial images across 7 emotion classes",
      "Achieved 94% validation accuracy with regularized fine-tuning",
      "Reduced model training time by 25% via optimized preprocessing and pipeline tuning",
      "Real-time facial expression detection at 30 FPS using OpenCV"
    ],
    featured: true,
    flagship: true,
    problemStatement:
      "Standard heavy CNN backbones cannot maintain smooth 30 FPS webcam inference on consumer CPUs without dropping frames or sacrificing emotion classification accuracy across subtle facial expressions.",
    architecture:
      "Live Video Stream → OpenCV Face Detection → Preprocessed Frame Normalization → MobileNetV3 Classifier → Real-Time 30 FPS Emotion Overlay.",
    stackDecisions:
      "Selected MobileNetV3 with depthwise separable convolutions and squeeze-and-excitation blocks over ResNet50/VGG16, paired with pre-fetched `tf.data` pipelines and OpenCV ROI cropping to keep inference lightweight.",
    challenges:
      "Maintaining high multi-class expression accuracy under real-time CPU budgets by adopting MobileNetV3 depthwise separable convolutions and streamlined OpenCV frame preprocessing.",
    performance:
      "Achieves 94% validation accuracy across 35,887 images and 7 classes while accelerating training by 25% and running at 30 FPS.",
    futureImprovements:
      "Integrate temporal smoothing with lightweight sequence models to stabilize frame-by-frame expression transitions.",
    codeSnippet: `# Optimized real-time frame inference pipeline
resized_face = cv2.resize(face, (224, 224))
normalized = np.expand_dims(resized_face / 255.0, axis=0)
predictions = emotion_model.predict(normalized, verbose=0)`,
    timeline: "Mar 2025 – Apr 2025",
    metrics: [
      { label: "Training Dataset", value: "35,887 Images" },
      { label: "Validation Accuracy", value: "94%" },
      { label: "Inference Speed", value: "30 FPS" },
      { label: "Training Speedup", value: "25% Faster" }
    ],
    article: {
      subtitle: "Engineering a lightweight MobileNetV3 computer vision pipeline delivering 94% accuracy and 30 FPS real-time emotion inference.",
      readingTime: "4 min read",
      sections: [
        {
          heading: "Why MobileNetV3 for Real-Time Emotion Classification",
          body: "Heavy convolutional backbones struggle to sustain 30 FPS on standard laptop CPUs during live webcam capture. By adopting MobileNetV3 with depthwise separable convolutions and squeeze-and-excitation blocks, the classifier maintains strong spatial representation at a fraction of the FLOPs.",
          bullets: [
            "Trained across 35,887 labeled facial expression images spanning 7 distinct emotion classes.",
            "Applied regularized fine-tuning and optimized tf.data input pipelines, cutting overall training time by 25%."
          ]
        },
        {
          heading: "Low-Latency OpenCV Inference Loop",
          body: "At runtime, OpenCV detects face regions per frame, crops and resizes ROIs to 224x224, normalizes pixel tensors in-place, and renders live probability overlays at a consistent 30 FPS."
        }
      ]
    }
  },
  {
    id: "proj-4",
    title: "CrackVision — Computer Vision Pipeline",
    description:
      "Structural defect detection pipeline fusing Gabor, LBP, GLCM, GrabCut, SVM (91.4% accuracy), and stereo-vision depth severity estimation.",
    liveUrl: "",
    githubUrl: "",
    image: "/images/projects/crackvision.webp",
    tags: ["Python", "OpenCV", "NumPy", "SVM", "Computer Vision"],
    domainCategory: "AI & ML",
    features: [
      "Gabor Filters, LBP, GLCM, and SIFT-HOG feature extraction",
      "GrabCut and Watershed segmentation techniques",
      "PCA/LDA dimensionality reduction with SVM classification",
      "Stereo-vision depth estimation for severity assessment",
      "End-to-end automated crack analysis pipeline"
    ],
    featured: false,
    flagship: false,
    problemStatement:
      "Manual infrastructure crack inspection is slow and error-prone, while naive edge detectors confuse moisture stains, aggregate texture, and lighting shadows with real fractures.",
    architecture:
      "Image Preprocessing Pipeline → Feature Extraction Cascade (Gabor + LBP + GLCM) → PCA Dimension Reduction → SVM Classifier → Stereo Disparity Depth Engine.",
    stackDecisions:
      "Combined multi-descriptor classical texture statistics (Gabor/LBP/GLCM) with PCA/LDA and SVM alongside GrabCut/Watershed segmentation for interpretable geometry extraction without requiring massive labeled defect datasets.",
    challenges:
      "Filtering surface stains, shadows, and aggregate noise from true structural fractures by pairing oriented edge descriptors with GrabCut segmentation and GLCM texture features.",
    performance:
      "Reaches 91.4% defect classification accuracy alongside sub-millimeter stereo crack width estimation.",
    futureImprovements:
      "Port feature extraction layers to C++ for GPU acceleration on UAV inspection feeds.",
    codeSnippet: `def extract_texture_features(gray_img):
    # Calculate Gray-Level Co-occurrence Matrix (GLCM)
    glcm = graycomatrix(gray_img, [1], [0, np.pi/4, np.pi/2], symmetric=True, normed=True)
    contrast = graycoprops(glcm, 'contrast')[0, 0]
    homogeneity = graycoprops(glcm, 'homogeneity')[0, 0]
    return contrast, homogeneity`,
    timeline: "Sep 2025 – Oct 2025",
    metrics: [
      { label: "Classification Accuracy", value: "91.4%" },
      { label: "Feature Descriptors", value: "Gabor/LBP/GLCM" },
      { label: "Segmentation", value: "GrabCut + Watershed" },
      { label: "Depth Precision", value: "Sub-Millimeter" }
    ],
    article: {
      subtitle: "Combining classical texture descriptors, morphological segmentation, and stereo disparity estimation for automated structural inspection.",
      readingTime: "5 min read",
      sections: [
        {
          heading: "Filtering Concrete Noise from True Structural Cracks",
          body: "Raw concrete surfaces contain stains, aggregate grain, and uneven shadows that trigger naive edge detectors. CrackVision combines oriented Gabor filter banks, Local Binary Patterns (LBP), GLCM texture statistics, and SIFT-HOG descriptors to distinguish true crack geometry from surface artifacts.",
          bullets: [
            "GrabCut and Watershed segmentation isolate crack regions before geometric measurement.",
            "PCA and LDA compress high-dimensional texture vectors prior to SVM classification (91.4% accuracy)."
          ]
        },
        {
          heading: "Stereo-Vision Severity Assessment",
          body: "Beyond binary detection, stereo disparity maps estimate crack width and surface depth at sub-millimeter precision, enabling automated structural risk categorization."
        }
      ]
    }
  },
  {
    id: "proj-5",
    title: "Professional Portfolio & Developer Showcase",
    description:
      "Full-stack Next.js 16 portfolio featuring Supabase PostgreSQL/Auth/Storage, Three.js Earth hero, live GitHub/LeetCode graphs, and Resend + SMTP comms.",
    liveUrl: "https://yuvraj-portfolio-gamma-three.vercel.app",
    githubUrl: "https://github.com/Yuvraj-Soni007/Yuvraj-Portfolio",
    image: "/images/projects/portfolio.webp",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Three.js"],
    domainCategory: "UI/UX & Frontend",
    features: [
      "Next.js App Router with TypeScript and Tailwind CSS v4",
      "Interactive 3D particle sphere and Earth-at-night parallax hero",
      "Lazy-loaded sections, custom terminal CLI, live LeetCode stats, and AI assistant",
      "SEO optimized with Schema.org JSON-LD, dynamic sitemap, and dedicated case-study routes"
    ],
    featured: false,
    flagship: false,
    problemStatement:
      "Static single-page portfolios quickly go stale without live CMS updates, lack transactional contact persistence, and often degrade Core Web Vitals when bundling 3D visuals eagerly.",
    architecture:
      "Next.js App Router ISR + Supabase PostgreSQL/RLS + Dynamic 3D/Section Code Splitting + Live GitHub/LeetCode Proxies + Resend/SMTP Mailer.",
    stackDecisions:
      "Used Next.js App Router ISR (`revalidate = 60`) with cookie-free public Supabase reads, dynamic client imports for below-the-fold sections and Three.js, and decoupled DB persistence before transactional email dispatch.",
    challenges:
      "Eliminating main-thread blocking from interactive 3D visuals and below-the-fold sections using Next.js dynamic imports, skeleton fallbacks, and reduced-motion guards.",
    performance:
      "Code-split dynamic imports reduce initial JS payload overhead and sustain smooth scroll transitions across desktop and mobile.",
    futureImprovements:
      "Add MDX-powered long-form engineering case studies with interactive architecture diagrams.",
    codeSnippet: `// Dynamic import of ThreeJS canvas to bypass Server Side Rendering
const Canvas3D = dynamic(() => import("./canvas-3d"), { ssr: false });`,
    timeline: "Ongoing",
    metrics: [
      { label: "Framework", value: "Next.js 16" },
      { label: "Styling", value: "Tailwind v4" },
      { label: "3D Engine", value: "Three.js R3F" },
      { label: "Interactive Tools", value: "CLI + AI Chat" }
    ],
    article: {
      subtitle: "Engineering a dark-space developer showcase with Next.js App Router, Three.js, Framer Motion parallax, and live API integrations.",
      readingTime: "4 min read",
      sections: [
        {
          heading: "Performance-First Architecture",
          body: "To keep initial page loads fast despite rich 3D starfields and interactive widgets, below-the-fold sections load lazily via `next/dynamic` with skeleton placeholders, while WebP imagery and deterministic Fibonacci point clouds avoid runtime layout shifts.",
          bullets: [
            "Dedicated `/projects/[id]` static routes generated at build time via `generateStaticParams()`.",
            "Live `/api/leetcode` GraphQL proxy with revalidation and snapshot fallback."
          ]
        },
        {
          heading: "Accessible Motion & Developer Craft",
          body: "All continuous animations—including the 3D starfield rotation, Earth parallax, and orbital rim glow—respect `prefers-reduced-motion` via Framer Motion's `useReducedMotion()` hook."
        }
      ]
    }
  },
  {
    id: "proj-6",
    title: "Sudoku Solver — Deep Reinforcement Learning",
    description:
      "Formulated 9x9 Sudoku as an MDP and trained a reward-shaped Deep Q-Network reaching an 89.2% solve rate in under 40 steps.",
    liveUrl: "",
    githubUrl: "",
    image: "/images/projects/sudoku-rl.webp",
    tags: ["Python", "TensorFlow", "DQN", "Reinforcement Learning"],
    domainCategory: "AI & ML",
    features: [
      "Markov Decision Process (MDP) modeling for Sudoku",
      "Deep Q-Network (DQN) for optimal move selection",
      "Reward shaping for convergence stability",
      "Real-time solution visualization"
    ],
    featured: false,
    flagship: false,
    problemStatement:
      "Binary win/loss reinforcement learning fails to converge in sparse 9x9 combinatorial puzzle spaces where random exploration virtually never reaches a completed grid.",
    architecture: "Sudoku Game Environment → DQN Agent → Replay Buffer → Target Neural Network update loop.",
    stackDecisions:
      "Adopted Deep Q-Learning with an experience replay buffer and periodic target-network updates paired with step-wise constraint reward shaping to supply dense gradient feedback.",
    challenges:
      "Overcoming sparse win/loss exploration signals across 9x9 puzzle trees by introducing dense step-wise constraint reward shaping.",
    performance:
      "Solves 9x9 Sudoku boards at an 89.2% success rate in fewer than 40 steps on average.",
    futureImprovements: "Upgrade to Double DQN (DDQN) or Dueling DQN to eliminate overestimation of Q-values.",
    codeSnippet: `def calculate_reward(board, action, is_valid):
    if not is_valid:
        return -10  # Penalize illegal moves
    if check_solved(board):
        return 100  # Large positive reward for solved board
    return 1  # Small positive reward for valid number placement`,
    timeline: "Jul 2025 – Aug 2025",
    metrics: [
      { label: "9x9 Solve Rate", value: "89.2%" },
      { label: "Avg Steps", value: "< 40 Steps" },
      { label: "Algorithm", value: "DQN + Replay" },
      { label: "Formulation", value: "MDP Env" }
    ],
    article: {
      subtitle: "Formulating constraint satisfaction as a sequential Markov Decision Process with reward-shaped Deep Q-Learning.",
      readingTime: "4 min read",
      sections: [
        {
          heading: "Reward Shaping for Sparse Combinatorial Spaces",
          body: "Standard binary win/loss rewards fail in 9x9 Sudoku because random exploration rarely reaches a completed board. Introducing intermediate positive rewards for valid placements and negative penalties for constraint violations gives the DQN dense gradient signals.",
          bullets: [
            "Experience replay buffer decorrelates sequential board states during mini-batch updates.",
            "Periodic target-network synchronization stabilizes Q-value estimation, reaching an 89.2% solve rate."
          ]
        }
      ]
    }
  },
  {
    id: "proj-7",
    title: "Tomato Leaf Disease Detection — CNN + Full Stack",
    description:
      "Transfer-learned MobileNetV2 crop classifier paired with Flask REST inference and a React upload workspace achieving 93.8% accuracy.",
    liveUrl: "",
    githubUrl: "",
    image: "/images/projects/tomato-leaf.webp",
    tags: ["Python", "TensorFlow", "CNN", "Flask", "React"],
    domainCategory: "Full-Stack",
    features: [
      "CNN-based disease classification model",
      "Flask REST API for real-time predictions",
      "React frontend with image upload and drag-drop",
      "Confidence scoring and disease identification"
    ],
    featured: false,
    flagship: false,
    problemStatement:
      "Field agricultural photographs vary sharply in lighting, angle, and background clutter compared to studio lab datasets, causing unaugmented models to misclassify real crops.",
    architecture: "React Frontend WebApp → Flask API Server → Trained TensorFlow/Keras CNN model (MobileNetV2 base).",
    stackDecisions:
      "Used transfer learning on MobileNetV2 with aggressive geometric/photometric augmentation served via a lightweight Flask prediction API and React drag-and-drop frontend.",
    challenges:
      "Preventing overfitting to studio lighting variations through geometric and photometric augmentation (flips, rotations, and brightness jitter).",
    performance:
      "Delivers 93.8% validation accuracy across 10 healthy and diseased tomato leaf classes.",
    futureImprovements: "Implement client-side inference using TensorFlow.js to enable offline usage without backend latency.",
    codeSnippet: `model = tf.keras.models.Sequential([
    tf.keras.applications.MobileNetV2(input_shape=(224, 224, 3), include_top=False),
    tf.keras.layers.GlobalAveragePooling2D(),
    tf.keras.layers.Dense(10, activation='softmax')
])`,
    timeline: "May 2025 – Jun 2025",
    metrics: [
      { label: "Validation Accuracy", value: "93.8%" },
      { label: "Disease Classes", value: "10 Classes" },
      { label: "Backbone", value: "MobileNetV2" },
      { label: "Stack", value: "React + Flask" }
    ],
    article: {
      subtitle: "Bridging transfer-learned MobileNetV2 crop diagnostics with an intuitive React drag-and-drop Flask web application.",
      readingTime: "4 min read",
      sections: [
        {
          heading: "Generalizing Across Field Lighting Conditions",
          body: "Agricultural leaf datasets often suffer from uniform studio lighting that breaks in outdoor photography. Extensive augmentation (random flips, rotations, zoom, and brightness jitter) alongside MobileNetV2 transfer learning lifted validation accuracy to 93.8% across 10 classes.",
          bullets: [
            "Flask REST backend validates uploaded images, resizes tensors to 224x224, and returns class probabilities.",
            "React frontend displays top disease predictions and confidence scores in real time."
          ]
        }
      ]
    }
  },
  {
    id: "proj-8",
    title: "ShopBot Diva — E-Commerce Web Application",
    description:
      "Full-stack MERN storefront optimized with MongoDB compound text indexing and HTTP caching—cutting API latency from 120ms to 45ms for 500+ users.",
    liveUrl: "",
    githubUrl: "",
    image: "/images/projects/shopbot-diva.webp",
    tags: ["React", "Node.js", "MongoDB", "Express", "MERN"],
    domainCategory: "UI/UX & Frontend",
    features: [
      "Full-stack MERN e-commerce platform",
      "Category-based browsing, search, and filtering",
      "500+ concurrent user support",
      "35% application performance improvement"
    ],
    featured: false,
    flagship: false,
    problemStatement:
      "Full-collection regex product filtering stalled under concurrent browsing loads, creating sluggish catalog search and checkout UX.",
    architecture: "React.js Client → Express.js Server → MongoDB Database (Mongoose models for users, products, orders).",
    stackDecisions:
      "Implemented MongoDB compound text indexes (`{ title: 'text', category: 1 }`) alongside HTTP cache-control headers and debounced React filter controls rather than unindexed collection scans.",
    challenges:
      "Eliminating slow catalog regex scans under concurrent browsing load by introducing compound MongoDB text indexes and HTTP cache headers.",
    performance:
      "Sustains 500+ concurrent active users while cutting average catalog API response time from 120ms to 45ms (+35% faster overall).",
    futureImprovements: "Integrate Stripe Payment Gateway and add automated order invoice PDF generation.",
    codeSnippet: `// Schema indexing for faster search queries
const ProductSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  price: Number
});
ProductSchema.index({ title: 'text', category: 1 });`,
    timeline: "Jan 2025 – Feb 2025",
    metrics: [
      { label: "Concurrent Users", value: "500+ Users" },
      { label: "API Latency", value: "120ms → 45ms" },
      { label: "Performance Gain", value: "+35% Faster" },
      { label: "Architecture", value: "MERN Stack" }
    ],
    article: {
      subtitle: "Scaling a full-stack MERN storefront from 120ms to 45ms average API latency using MongoDB compound indexing and HTTP caching.",
      readingTime: "4 min read",
      sections: [
        {
          heading: "Query Optimization & Compound Indexing",
          body: "Full-collection regex scans degrade rapidly once concurrent traffic rises. By indexing product titles and category keys in Mongoose (`{ title: 'text', category: 1 }`) and pairing responses with cache-control headers, catalog queries dropped from 120ms to 45ms while supporting 500+ concurrent users.",
          bullets: [
            "Responsive React storefront with instant category filtering and search.",
            "Clean Express REST API separation for users, products, and cart/order flows."
          ]
        }
      ]
    }
  }
];

export const experienceData: Experience[] = [
  {
    id: "exp-1",
    company: "Queens Of Change Foundation",
    role: "Mobile App Development Intern",
    type: "Internship",
    period: "Nov 2026 – Present",
    location: "Remote",
    responsibilities: [
      "Engineered cross-platform React Native workflows enabling community volunteers to discover, filter, and register for outreach programs.",
      "Integrated 8+ RESTful backend endpoints with client-side persistence and optimistic caching for unreliable network environments."
    ],
    achievements: [
      "Onboarded 100+ active community volunteers onto the production mobile registration flow.",
      "Preserved uninterrupted offline read/write continuity across 8+ synced API endpoints while lowering sync latency."
    ]
  },
  {
    id: "exp-2",
    company: "Zetheta Algorithms Private Limited",
    role: "UI/UX Designer",
    type: "Internship",
    period: "Aug 2026 – Sept 2026",
    location: "Remote",
    responsibilities: [
      "Designed an adaptive real-time risk-monitoring dashboard spanning 15+ interactive telemetry views and incident alert states.",
      "Standardized responsive grids, severity tokens, and UI components inside a modular Figma design library tailored for engineering handoff."
    ],
    achievements: [
      "Accelerated front-end developer handoff turnaround by 30% through documented component states and responsive specs.",
      "Distilled dense real-time operational telemetry into scannable visual alert hierarchies across 15+ screens."
    ]
  },
  {
    id: "exp-3",
    company: "Shwetansh Welfare And Educational Trust",
    role: "Junior Manager – Design Team",
    type: "Internship",
    period: "Apr 2025 – Oct 2025",
    location: "Remote",
    responsibilities: [
      "Led visual direction and brand consistency across outreach campaigns, student workshops, and digital communication channels.",
      "Managed review cycles, asset templates, and delivery timelines across the volunteer design team."
    ],
    achievements: [
      "Delivered 25+ digital posters, social creatives, and event branding kits on deadline across recurring outreach initiatives.",
      "Awarded an official Appraisal Letter and Letter of Recommendation for execution quality and team leadership."
    ]
  }
];

export const servicesData: Service[] = [
  {
    id: "srv-1",
    title: "Full-Stack Web & Mobile Engineering",
    description:
      "Building scalable web platforms and cross-platform mobile applications with Next.js, React, React Native, TypeScript, Node.js, Flask, PostgreSQL, and MongoDB.",
    icon: "Code",
    features: [
      "SSR/ISR web apps in Next.js, React & TypeScript",
      "Cross-platform React Native apps with offline state sync",
      "Schema-validated REST APIs (Node.js, Express, Flask)",
      "PostgreSQL, Supabase RLS, MongoDB & MySQL modeling"
    ]
  },
  {
    id: "srv-2",
    title: "Applied AI, LLMs & NLP Systems",
    description:
      "Engineering production-oriented machine learning services, semantic document-matching engines, and containerized model runtimes with PyTorch, TensorFlow, and Docker.",
    icon: "Cpu",
    features: [
      "Custom deep learning training & inference pipelines",
      "LLM structured extraction & cosine vector matching",
      "Latency optimization & memory-bounded model serving",
      "Dockerized multi-language execution & sandboxing"
    ]
  },
  {
    id: "srv-3",
    title: "Computer Vision & Product UI Systems",
    description:
      "Delivering real-time OpenCV detection pipelines alongside modular Figma design systems built for fast, zero-friction engineering handoff.",
    icon: "Terminal",
    features: [
      "Real-time facial & defect detection at 30 FPS",
      "Texture analysis, segmentation & stereo depth pipelines",
      "Tokenized Figma component libraries & clickable specs",
      "High-contrast telemetry dashboards & data UIs"
    ]
  }
];

export const testimonialsData: Testimonial[] = [
  {
    id: "test-1",
    clientName: "Shwetansh Welfare And Educational Trust",
    role: "Appraisal & Letter of Recommendation",
    company: "Design Leadership • Apr 2025 – Oct 2025",
    review:
      "Awarded an official Appraisal Letter and Letter of Recommendation for leading the design team across 25+ multi-channel campaign creatives, maintaining brand consistency, and delivering reliably on schedule.",
    rating: 5
  }
];

export const certificatesData: Certificate[] = [
  {
    id: "cert-1",
    title: "Oracle Java Foundations Associate",
    organization: "Oracle",
    date: "2025",
    category: "Core CS & Programming",
    summary: "Validated proficiency in Java object-oriented architecture, JVM execution fundamentals, exception handling, and core standard APIs.",
    skills: ["Java", "Object-Oriented Design", "JVM Fundamentals"],
    credentialUrl: "#"
  },
  {
    id: "cert-2",
    title: "MERN Full Stack Certification",
    organization: "Ethnus",
    date: "2025",
    category: "Full-Stack Engineering",
    summary: "Completed intensive full-stack training spanning MongoDB schema design, Express.js REST services, React interfaces, and Node.js runtimes.",
    skills: ["MongoDB", "Express.js", "React", "Node.js"],
    credentialUrl: "#"
  },
  {
    id: "cert-3",
    title: "Applied Machine Learning in Python",
    organization: "University of Michigan",
    date: "2025",
    category: "Machine Learning",
    summary: "Built and evaluated supervised and unsupervised models in Scikit-Learn with cross-validation, regularization, and feature engineering.",
    skills: ["Scikit-Learn", "Python", "Model Evaluation"],
    credentialUrl: "#"
  },
  {
    id: "cert-4",
    title: "Gen AI Academy",
    organization: "Google Cloud",
    date: "2026",
    category: "Generative AI & Cloud",
    summary: "Completed hands-on engineering labs in generative AI workflows, prompt design, multimodal systems, and LLM integration on Google Cloud.",
    skills: ["Generative AI", "LLMs", "Google Cloud"],
    credentialUrl: "#"
  },
  {
    id: "cert-5",
    title: "Graph Theory Programming Camp",
    organization: "AlgoUniversity",
    date: "2025",
    category: "Algorithms & DSA",
    summary: "Intensive algorithmic problem-solving bootcamp covering graph traversals, shortest paths, spanning trees, network flow, and tree DP.",
    skills: ["Graph Algorithms", "Competitive Programming", "DSA"],
    credentialUrl: "#"
  },
  {
    id: "cert-6",
    title: "Google IT Support Professional Certificate",
    organization: "Google",
    date: "2026",
    category: "Systems & Infrastructure",
    summary: "Applied systems training covering Linux administration, TCP/IP networking, DNS, diagnostics, and security fundamentals.",
    skills: ["Linux", "Networking", "System Administration"],
    credentialUrl: "#"
  },
  {
    id: "cert-7",
    title: "Russian as a Foreign Language",
    organization: "Synergy University",
    date: "2024",
    category: "Language Studies",
    summary: "Structured university coursework in Russian grammar, reading comprehension, and cross-cultural communication.",
    skills: ["Russian Language", "Cross-Cultural Communication"],
    credentialUrl: "#"
  }
];
