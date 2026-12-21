-- Seed: Verified Portfolio Data for Yuvraj Soni (Idempotent)

-- 1. Primary Profile
INSERT INTO public.profiles (
  is_primary, full_name, professional_title, short_bio, detailed_bio,
  location, email, phone, resume_url,
  github_url, linkedin_url, leetcode_url, twitter_url, availability_status
)
VALUES (
  true,
  'Yuvraj Soni',
  'Full Stack Web Developer & AI/ML Engineer',
  'Full Stack Web Developer & B.Tech CSE (AI/ML) student at VIT Bhopal, crafting scalable web applications with React, Next.js, Node.js, and TypeScript—alongside deep learning and computer vision systems.',
  'Computer Science student specializing in Artificial Intelligence and Machine Learning at Vellore Institute of Technology, Bhopal. Building scalable full-stack platforms, cross-platform React Native apps, and computer vision pipelines.',
  'Bhopal, India',
  'soniyuvi0987@gmail.com',
  '+91-70568-08500',
  '/resume.pdf',
  'https://github.com/Yuvraj-Soni007',
  'https://www.linkedin.com/in/yuvraj-soni007/',
  'https://leetcode.com/u/xDRi7ZBOEQ/',
  'https://x.com/The_YuvrajSoni',
  'Open To Work'
)
ON CONFLICT (is_primary) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  professional_title = EXCLUDED.professional_title,
  short_bio = EXCLUDED.short_bio,
  detailed_bio = EXCLUDED.detailed_bio,
  location = EXCLUDED.location,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  resume_url = EXCLUDED.resume_url,
  github_url = EXCLUDED.github_url,
  linkedin_url = EXCLUDED.linkedin_url,
  leetcode_url = EXCLUDED.leetcode_url,
  twitter_url = EXCLUDED.twitter_url,
  availability_status = EXCLUDED.availability_status;

-- 2. Projects
INSERT INTO public.projects (
  title, slug, short_description, detailed_description, category, thumbnail_url,
  github_url, live_demo_url, features, architecture, challenges, performance,
  future_improvements, code_snippet, featured, published, display_order, timeline
)
VALUES
(
  'CodeForge — Docker-Based Online Code Execution Platform',
  'proj-1',
  'Engineered a sandboxed online judge using isolated Docker containers to compile and execute code across 5+ programming languages.',
  'Engineered a sandboxed online judge using isolated Docker containers to compile and execute code across 5+ programming languages. Built a scalable evaluation engine handling automated test-case suites, submission queues, and sub-second execution analytics.',
  'Full Stack',
  '/images/projects/codeforge.webp',
  '#', '#',
  ARRAY[
    'Sandboxed execution across 5+ programming languages in isolated Docker containers',
    'Scalable evaluation engine with automated test-case suites and submission queues',
    'Sub-second execution analytics and real-time runtime telemetry',
    '100% Linux capability drop and strict resource limits for sandbox security hardening'
  ],
  'React Frontend → Node.js / REST API Gateway → Async Submission Queue → Isolated Docker Container Runtimes → Evaluation & Analytics Store.',
  'Preventing hostile submissions (infinite loops, fork bombs, disk exhaustion) via capability dropping, PID limits, memory capping (256MB), and read-only mounts.',
  'Delivers sub-second execution analytics across automated test-case suites with isolated container sandboxing.',
  'Support interactive stdin/stdout debugging streams via WebSockets and add native toolchains for Rust and Go.',
  'docker run --rm --network none --cap-drop ALL --pids-limit 20 --memory 256m --read-only sandbox-runtime-image',
  true, true, 1, 'Jan 2026 – Mar 2026'
),
(
  'ResumeAI — LLM-Powered Resume & Job Matching Engine',
  'proj-2',
  'Developed an AI resume analytics platform using LLMs to extract skills and evaluate candidate fit across 15+ metrics.',
  'Developed an AI resume analytics platform using Large Language Models to extract skills and evaluate candidate fit across 15+ metrics. Implemented semantic job-description matching and ATS scoring, boosting resume keyword alignment by up to 40%.',
  'AI & ML',
  '/images/projects/resumeai.webp',
  '#', '#',
  ARRAY[
    'LLM-powered resume parsing and extraction evaluating candidate fit across 15+ metrics',
    'Semantic job-description matching and ATS scoring engine',
    'Boosted resume keyword alignment by up to 40% with targeted recommendations',
    'Multi-format resume upload support (PDF, DOCX)'
  ],
  'React Web Client → Flask REST API → Document Parser → LLM Extraction Pipeline → Semantic Vector Similarity & ATS Scoring Engine.',
  'Handling inconsistent multi-column resume layouts by normalizing blocks into structured markdown sections prior to LLM evaluation.',
  'Evaluates candidate fit across 15+ structured metrics and boosts resume keyword alignment by up to 40%.',
  'Add automated career roadmap generation recommending tailored projects and certifications.',
  NULL,
  true, true, 2, 'Nov 2025 – Dec 2025'
),
(
  'Facial Expression Recognition — Real-Time Deep Learning Pipeline',
  'proj-3',
  'Trained MobileNetV3 on 35,887 facial images achieving 94% validation accuracy across 7 emotion classes at 30 FPS.',
  'Trained a MobileNetV3 classification model on 35,887 facial images, achieving 94% validation accuracy across 7 emotion classes. Optimized the inference pipeline to reduce model training time by 25% and deliver real-time detection at 30 FPS.',
  'Computer Vision',
  '/images/projects/facial-expression.webp',
  '#', '#',
  ARRAY[
    'Trained MobileNetV3 on 35,887 facial images across 7 emotion classes',
    'Achieved 94% validation accuracy with regularized fine-tuning',
    'Reduced model training time by 25% via optimized preprocessing',
    'Real-time facial expression detection at 30 FPS using OpenCV'
  ],
  'Live Video Stream → OpenCV Face Detection → Frame Normalization → MobileNetV3 Classifier → Real-Time 30 FPS Emotion Overlay.',
  'Balancing high accuracy across 7 emotion classes with low-latency CPU inference.',
  '94% validation accuracy on 35,887 images, 25% faster training time, and 30 FPS real-time inference.',
  'Integrate temporal smoothing with lightweight sequence models.',
  NULL,
  true, true, 3, 'Mar 2025 – Apr 2025'
),
(
  'CrackVision — Computer Vision Pipeline',
  'proj-4',
  'End-to-end structural crack analysis pipeline using Gabor Filters, LBP, GLCM, GrabCut, Watershed, PCA/LDA, SVM, and stereo depth.',
  'Developed an end-to-end structural crack analysis pipeline using advanced computer vision techniques including Gabor Filters, LBP, GLCM, SIFT-HOG, GrabCut, and Watershed segmentation. Implements PCA/LDA feature reduction with SVM classification and stereo-vision depth estimation.',
  'Computer Vision',
  '/images/projects/crackvision.webp',
  '#', '#',
  ARRAY[
    'Gabor Filters, LBP, GLCM, and SIFT-HOG feature extraction',
    'GrabCut and Watershed segmentation techniques',
    'PCA/LDA dimensionality reduction with SVM classification',
    'Stereo-vision depth estimation for severity assessment'
  ],
  'Image Preprocessing → Feature Extraction Cascade → PCA Dimension Reduction → SVM Classifier → Stereo Disparity Depth Engine.',
  'Filtering shadows, moisture, and dust from true concrete cracks via GrabCut + texture analysis.',
  '91.4% classification accuracy with sub-millimeter stereo crack width measurements.',
  'Port feature extraction layers to C++ for GPU acceleration.',
  NULL,
  true, true, 4, 'Sep 2025 – Oct 2025'
),
(
  'Professional Portfolio & Developer Showcase',
  'proj-5',
  'Responsive portfolio built with Next.js App Router, TypeScript, Tailwind CSS v4, Three.js, Framer Motion, and Supabase.',
  'Designed and deployed a responsive portfolio website showcasing technical projects, certifications, blogs, and software engineering experience. Built with Next.js App Router, Three.js, Framer Motion, Supabase PostgreSQL, and an interactive AI assistant.',
  'Full Stack',
  '/images/projects/portfolio.webp',
  '#', '#',
  ARRAY[
    'Next.js App Router with TypeScript and Tailwind CSS v4',
    'Interactive 3D particle sphere and Earth-at-night parallax hero',
    'Supabase PostgreSQL backend, Auth CMS, and Resend email notifications',
    'SEO optimized with Schema.org JSON-LD and dynamic sitemap'
  ],
  'Next.js App Router + Route Handlers → Supabase PostgreSQL / Auth / Storage + Resend Email.',
  'Optimizing 3D rendering elements and below-the-fold sections to prevent main-thread blocking.',
  'Fast static/SSR shell with dynamic backend integration.',
  'Expand MDX case studies and live telemetry charts.',
  NULL,
  false, true, 5, 'Ongoing'
),
(
  'Sudoku Solver — Deep Reinforcement Learning',
  'proj-6',
  'Modeled Sudoku as a Markov Decision Process and trained a Deep Q-Network (DQN) with reward shaping.',
  'Modeled Sudoku as a Markov Decision Process and trained a Deep Q-Network (DQN) for optimal move selection. Applied reward shaping techniques to improve convergence stability and solution accuracy.',
  'AI & ML',
  '/images/projects/sudoku-rl.webp',
  '#', '#',
  ARRAY['Markov Decision Process (MDP) modeling', 'Deep Q-Network (DQN) move selection', 'Reward shaping for convergence stability'],
  'Sudoku Environment → DQN Agent → Replay Buffer → Target Network update loop.',
  'Sparse rewards during early training cycles mitigated with step-wise reward shaping.',
  '89.2% solve rate on 9x9 puzzles in under 40 steps on average.',
  'Upgrade to Double DQN or Dueling DQN.',
  NULL,
  false, true, 6, 'Jul 2025 – Aug 2025'
),
(
  'Tomato Leaf Disease Detection — CNN + Full Stack',
  'proj-7',
  'CNN-based disease classification model integrated with Flask REST APIs and a React frontend.',
  'Built a CNN-based disease classification model for real-time tomato leaf diagnosis. Integrated Flask REST APIs with React frontend for image upload, prediction, and confidence scoring.',
  'AI & ML',
  '/images/projects/tomato-leaf.webp',
  '#', '#',
  ARRAY['CNN-based disease classification model', 'Flask REST API for real-time predictions', 'React frontend with drag-drop upload'],
  'React Frontend → Flask API Server → TensorFlow/Keras MobileNetV2 CNN.',
  'Preventing overfitting to dataset lighting via image augmentation.',
  '93.8% validation accuracy across 10 classes.',
  'Add client-side TensorFlow.js inference.',
  NULL,
  false, true, 7, 'May 2025 – Jun 2025'
),
(
  'ShopBot Diva — E-Commerce Web Application',
  'proj-8',
  'Full-stack MERN e-commerce platform supporting 500+ concurrent users with 35% performance improvement.',
  'Developed a full-stack e-commerce platform with category-based browsing, search, and filtering. Supported 500+ concurrent users and improved application performance by 35%.',
  'Full Stack',
  '/images/projects/shopbot-diva.webp',
  '#', '#',
  ARRAY['Full-stack MERN e-commerce platform', 'Category-based browsing, search, and filtering', '500+ concurrent user support'],
  'React Client → Express Server → MongoDB Database.',
  'Eliminating catalog query bottlenecks with compound text indexing and cache headers.',
  'Supports 500+ concurrent users; API latency cut from 120ms to 45ms.',
  'Integrate Stripe payment gateway and automated invoice PDFs.',
  NULL,
  false, true, 8, 'Jan 2025 – Feb 2025'
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  short_description = EXCLUDED.short_description,
  detailed_description = EXCLUDED.detailed_description,
  thumbnail_url = EXCLUDED.thumbnail_url,
  featured = EXCLUDED.featured,
  display_order = EXCLUDED.display_order;

-- 3. Technologies & Project-Technology Links
INSERT INTO public.technologies (name, category)
VALUES
  ('Next.js', 'Frontend Development'),
  ('React', 'Frontend Development'),
  ('TypeScript', 'Programming Languages'),
  ('Tailwind CSS', 'Frontend Development'),
  ('Node.js', 'Backend Development'),
  ('Express', 'Backend Development'),
  ('Flask', 'Backend Development'),
  ('Python', 'Programming Languages'),
  ('Docker', 'Development Tools'),
  ('TensorFlow', 'AI & ML'),
  ('OpenCV', 'AI & ML'),
  ('MongoDB', 'Database'),
  ('Three.js', 'Frontend Development')
ON CONFLICT (name) DO NOTHING;

-- 4. Skills (No arbitrary percentages)
INSERT INTO public.skills (name, category, display_order, is_visible)
VALUES
  ('Python', 'Programming Languages', 1, true),
  ('Java', 'Programming Languages', 2, true),
  ('C++', 'Programming Languages', 3, true),
  ('JavaScript', 'Programming Languages', 4, true),
  ('TypeScript', 'Programming Languages', 5, true),
  ('SQL', 'Programming Languages', 6, true),
  ('React.js', 'Frontend Development', 7, true),
  ('Next.js', 'Frontend Development', 8, true),
  ('React Native', 'Frontend Development', 9, true),
  ('Tailwind CSS', 'Frontend Development', 10, true),
  ('Figma', 'Frontend Development', 11, true),
  ('Node.js', 'Backend Development', 12, true),
  ('Express.js', 'Backend Development', 13, true),
  ('Flask', 'Backend Development', 14, true),
  ('RESTful APIs', 'Backend Development', 15, true),
  ('MongoDB', 'Database', 16, true),
  ('MySQL', 'Database', 17, true),
  ('PostgreSQL', 'Database', 18, true),
  ('TensorFlow', 'AI & Machine Learning', 19, true),
  ('PyTorch', 'AI & Machine Learning', 20, true),
  ('OpenCV', 'AI & Machine Learning', 21, true),
  ('Scikit Learn', 'AI & Machine Learning', 22, true),
  ('LLMs & NLP', 'AI & Machine Learning', 23, true),
  ('Docker', 'Development Tools', 24, true),
  ('Git & GitHub', 'Development Tools', 25, true),
  ('Linux', 'Development Tools', 26, true)
ON CONFLICT (name) DO UPDATE SET
  category = EXCLUDED.category,
  display_order = EXCLUDED.display_order;

-- 5. Education
INSERT INTO public.education (institution, degree, specialization, location, start_year, end_year, grade, highlights, display_order)
SELECT 'Vellore Institute of Technology, Bhopal', 'B.Tech in Computer Science and Engineering', 'Artificial Intelligence & Machine Learning', 'Bhopal, India', 2023, 2027, 'CGPA: 7.93',
  ARRAY[
    'Specialization in AI/ML with focus on Deep Learning, Computer Vision, and NLP',
    'Built scalable full-stack, mobile, and AI engineering projects',
    'Active problem solver on LeetCode and participant in algorithmic camps'
  ], 1
WHERE NOT EXISTS (SELECT 1 FROM public.education WHERE institution = 'Vellore Institute of Technology, Bhopal');

INSERT INTO public.education (institution, degree, specialization, location, start_year, end_year, grade, highlights, display_order)
SELECT 'Dayanand Sr. Sec. School, Nathusari Chopta', 'CBSE (Class XII)', 'Science Stream', 'Nathusari Chopta, India', 2022, 2023, '63.6%', '{}', 2
WHERE NOT EXISTS (SELECT 1 FROM public.education WHERE degree = 'CBSE (Class XII)');

INSERT INTO public.education (institution, degree, specialization, location, start_year, end_year, grade, highlights, display_order)
SELECT 'Dayanand Sr. Sec. School, Nathusari Chopta', 'CBSE (Class X)', 'General Studies', 'Nathusari Chopta, India', 2020, 2021, '65.8%', '{}', 3
WHERE NOT EXISTS (SELECT 1 FROM public.education WHERE degree = 'CBSE (Class X)');

-- 6. Experience
INSERT INTO public.experience (organization, role, employment_type, location, start_date, end_date, currently_working, period_label, responsibilities, achievements, display_order)
SELECT 'Queens Of Change Foundation', 'Mobile App Development Intern', 'Internship', 'Remote', '2026-11-01', NULL, true, 'Nov 2026 – Present',
  ARRAY[
    'Developed cross-platform mobile features enabling 100+ community volunteers to discover and register for local outreach programs',
    'Integrated 8+ backend REST APIs with local caching, reducing data sync latency and maintaining full offline functionality'
  ],
  ARRAY[
    'Enabled 100+ active community volunteers with seamless mobile program discovery & registration',
    'Maintained full offline functionality across 8+ integrated REST endpoints via local caching'
  ], 1
WHERE NOT EXISTS (SELECT 1 FROM public.experience WHERE organization = 'Queens Of Change Foundation');

INSERT INTO public.experience (organization, role, employment_type, location, start_date, end_date, currently_working, period_label, responsibilities, achievements, display_order)
SELECT 'Zetheta Algorithms Private Limited', 'UI/UX Designer', 'Internship', 'Remote', '2026-08-01', '2026-09-30', false, 'Aug 2026 – Sept 2026',
  ARRAY[
    'Designed an adaptive real-time risk monitoring dashboard system with 15+ interactive wireframes and a reusable Figma component library',
    'Streamlined front-end developer handoff by 30% while structuring complex telemetry into clear visual alerts for rapid risk assessment'
  ],
  ARRAY[
    'Delivered 15+ interactive wireframes and a reusable Figma component library',
    'Reduced front-end developer handoff time by 30% with clear telemetry alert hierarchies'
  ], 2
WHERE NOT EXISTS (SELECT 1 FROM public.experience WHERE organization = 'Zetheta Algorithms Private Limited');

INSERT INTO public.experience (organization, role, employment_type, location, start_date, end_date, currently_working, period_label, responsibilities, achievements, display_order)
SELECT 'Shwetansh Welfare And Educational Trust', 'Junior Manager – Design Team', 'Internship', 'Remote', '2025-04-01', '2025-10-31', false, 'Apr 2025 – Oct 2025',
  ARRAY[
    'Directed visual branding and produced 25+ digital posters, social creatives, and event assets across multi-channel outreach campaigns',
    'Coordinated design team deliverables and maintained brand consistency across outreach programs'
  ],
  ARRAY[
    'Awarded an official Appraisal Letter and Letter of Recommendation in recognition of consistent design execution and team leadership',
    'Produced 25+ digital posters, social creatives, and multi-channel event assets'
  ], 3
WHERE NOT EXISTS (SELECT 1 FROM public.experience WHERE organization = 'Shwetansh Welfare And Educational Trust');

-- 7. Achievements (Including Floor Student Representative 2026–2027)
INSERT INTO public.achievements (title, subtitle, organization, category, tenure, description, highlights, is_featured, published, display_order)
SELECT
  'Floor Student Representative (FSR)',
  'Hostel Block Floor • Student Leadership',
  'VIT Bhopal Hostel Administration',
  'Campus Leadership',
  'Academic Year 2026–2027',
  'Elected/appointed student representative for the hostel block floor during Academic Year 2026–2027, acting as the primary bridge between floor residents, the Faculty in Residence (FR), and the Hostel Committee.',
  ARRAY[
    'Conducted regular coordination and review meetings with the Faculty in Residence (FR) and the Hostel Committee to represent resident feedback and resolve floor-level operational matters.',
    'Planned, organized, and managed floor and hostel-wide student events, coordinating schedules, logistics, and resident participation end-to-end.',
    'Contributed new innovative ideas and student-centric initiatives to enhance community engagement, residential collaboration, and floor life.',
    'Collaborated across peer representatives and faculty coordinators to foster an inclusive, well-managed hostel environment.'
  ],
  true, true, 1
WHERE NOT EXISTS (SELECT 1 FROM public.achievements WHERE title = 'Floor Student Representative (FSR)');

INSERT INTO public.achievements (title, subtitle, organization, category, description, is_featured, published, display_order)
SELECT '94% Accuracy on 35,887 Facial Images', 'MobileNetV3 Real-Time 30 FPS Pipeline', 'Personal Research', 'Milestone',
  'Trained MobileNetV3 across 7 emotion classes, reducing model training time by 25% while delivering real-time facial expression detection at 30 FPS.',
  false, true, 2
WHERE NOT EXISTS (SELECT 1 FROM public.achievements WHERE title = '94% Accuracy on 35,887 Facial Images');

INSERT INTO public.achievements (title, subtitle, organization, category, description, is_featured, published, display_order)
SELECT '40% Boost in Resume Keyword Alignment', 'ResumeAI LLM & ATS Matching Engine', 'Personal Project', 'Milestone',
  'Evaluates candidate fit across 15+ metrics using Large Language Models, semantic job-description matching, and ATS scoring.',
  false, true, 3
WHERE NOT EXISTS (SELECT 1 FROM public.achievements WHERE title = '40% Boost in Resume Keyword Alignment');

INSERT INTO public.achievements (title, subtitle, organization, category, description, is_featured, published, display_order)
SELECT '100+ Volunteers & 8+ Cached REST APIs', 'Queens Of Change Foundation', 'Queens Of Change Foundation', 'Milestone',
  'Developed cross-platform mobile features enabling 100+ community volunteers to discover and register for outreach programs with full offline functionality.',
  false, true, 4
WHERE NOT EXISTS (SELECT 1 FROM public.achievements WHERE title = '100+ Volunteers & 8+ Cached REST APIs');

INSERT INTO public.achievements (title, subtitle, organization, category, description, is_featured, published, display_order)
SELECT '30% Faster Developer Handoff', 'Zetheta Algorithms Private Limited', 'Zetheta Algorithms Private Limited', 'Milestone',
  'Designed an adaptive real-time risk monitoring dashboard with 15+ interactive wireframes and a reusable Figma component library.',
  false, true, 5
WHERE NOT EXISTS (SELECT 1 FROM public.achievements WHERE title = '30% Faster Developer Handoff');

INSERT INTO public.achievements (title, subtitle, organization, category, description, is_featured, published, display_order)
SELECT '7.93 B.Tech CGPA (AI/ML)', 'Vellore Institute of Technology, Bhopal', 'Vellore Institute of Technology, Bhopal', 'Academic',
  'Maintained a strong 7.93 CGPA in Computer Science and Engineering (AI/ML) alongside graph theory and full-stack engineering credentials.',
  false, true, 6
WHERE NOT EXISTS (SELECT 1 FROM public.achievements WHERE title = '7.93 B.Tech CGPA (AI/ML)');

INSERT INTO public.achievements (title, subtitle, organization, category, description, is_featured, published, display_order)
SELECT 'Appraisal Letter & Letter of Recommendation', 'Shwetansh Welfare And Educational Trust', 'Shwetansh Welfare And Educational Trust', 'Recognition',
  'Produced 25+ digital posters and multi-channel campaign creatives, earning an official Appraisal Letter and Letter of Recommendation for leadership.',
  false, true, 7
WHERE NOT EXISTS (SELECT 1 FROM public.achievements WHERE title = 'Appraisal Letter & Letter of Recommendation');

-- 8. Certificates
INSERT INTO public.certificates (title, issuing_organization, issue_date, category, summary, skills, credential_url, display_order)
SELECT 'Oracle Java Foundations Associate', 'Oracle', '2025', 'Core CS & Programming',
  'Certified mastery of Java object-oriented programming, JVM fundamentals, exception handling, and core standard libraries.',
  ARRAY['Java', 'OOP', 'JVM & Core APIs'], '#', 1
WHERE NOT EXISTS (SELECT 1 FROM public.certificates WHERE title = 'Oracle Java Foundations Associate');

INSERT INTO public.certificates (title, issuing_organization, issue_date, category, summary, skills, credential_url, display_order)
SELECT 'MERN Full Stack Certification', 'Ethnus', '2025', 'Full Stack Web',
  'End-to-end full-stack web engineering covering MongoDB data modeling, Express.js REST APIs, React UI architecture, and Node.js runtimes.',
  ARRAY['MongoDB', 'Express.js', 'React', 'Node.js'], '#', 2
WHERE NOT EXISTS (SELECT 1 FROM public.certificates WHERE title = 'MERN Full Stack Certification');

INSERT INTO public.certificates (title, issuing_organization, issue_date, category, summary, skills, credential_url, display_order)
SELECT 'Applied Machine Learning in Python', 'University of Michigan', '2025', 'AI & Machine Learning',
  'Supervised and unsupervised ML workflows in Scikit-Learn including model selection, cross-validation, regularization, and feature evaluation.',
  ARRAY['Scikit-Learn', 'Python', 'Model Evaluation'], '#', 3
WHERE NOT EXISTS (SELECT 1 FROM public.certificates WHERE title = 'Applied Machine Learning in Python');

INSERT INTO public.certificates (title, issuing_organization, issue_date, category, summary, skills, credential_url, display_order)
SELECT 'Gen AI Academy', 'Google Cloud', '2026', 'AI & Cloud',
  'Hands-on training in generative AI foundations, prompt engineering, multimodal models, and building production-ready LLM workflows on Google Cloud.',
  ARRAY['Generative AI', 'LLMs', 'Google Cloud'], '#', 4
WHERE NOT EXISTS (SELECT 1 FROM public.certificates WHERE title = 'Gen AI Academy');

INSERT INTO public.certificates (title, issuing_organization, issue_date, category, summary, skills, credential_url, display_order)
SELECT 'Graph Theory Programming Camp', 'AlgoUniversity', '2025', 'Algorithms & DSA',
  'Intensive algorithmic problem-solving covering graph traversals, shortest paths, spanning trees, network flow, and dynamic programming on trees.',
  ARRAY['Graph Algorithms', 'Competitive Programming', 'DSA'], '#', 5
WHERE NOT EXISTS (SELECT 1 FROM public.certificates WHERE title = 'Graph Theory Programming Camp');

INSERT INTO public.certificates (title, issuing_organization, issue_date, category, summary, skills, credential_url, display_order)
SELECT 'Google IT Support Professional Certificate', 'Google', '2026', 'Systems & IT',
  'Foundational infrastructure skills across Linux administration, TCP/IP networking, DNS, system troubleshooting, and security fundamentals.',
  ARRAY['Linux', 'Networking', 'System Administration'], '#', 6
WHERE NOT EXISTS (SELECT 1 FROM public.certificates WHERE title = 'Google IT Support Professional Certificate');

INSERT INTO public.certificates (title, issuing_organization, issue_date, category, summary, skills, credential_url, display_order)
SELECT 'Russian as a Foreign Language', 'Synergy University', '2024', 'Language & Communication',
  'Structured academic coursework in Russian grammar, reading comprehension, and cross-cultural communication.',
  ARRAY['Russian Language', 'Cross-Cultural Communication'], '#', 7
WHERE NOT EXISTS (SELECT 1 FROM public.certificates WHERE title = 'Russian as a Foreign Language');

-- 9. Site Settings
INSERT INTO public.site_settings (setting_key, setting_value)
VALUES
  ('hero_config', '{"activeIdentity": "monogram", "showAvailabilityBadge": true}'::jsonb),
  ('contact_config', '{"receiverEmail": "soniyuvi0987@gmail.com", "rateLimitMax": 5, "rateLimitWindowMinutes": 10}'::jsonb),
  ('seo_config', '{"siteName": "Yuvraj Soni | Full Stack Web Developer & AI/ML Engineer", "defaultOgImage": "/og-image.png"}'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;
