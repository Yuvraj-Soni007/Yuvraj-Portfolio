# Production-Ready Full Stack AI Engineer Portfolio

A premium-quality, high-performance portfolio website built using the latest Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4. Features responsive 3D canvasses, interactive console shells, and AI chatbot integration.

---

## 🚀 Key Features

* **3D Hero Backdrop**: Rendered using Three.js, React Three Fiber, and Drei utilizing a pure Fibonacci spiral distribution.
* **Fluid Custom Cursor**: Smooth coordinates follower using spring physics.
* **Canvas Particles Network**: Dynamic floating molecular background.
* **Interactive CLI Terminal**: Terminal shell dialog supporting interactive commands (`help`, `neofetch`, `skills`, `projects`, `contact`, `clear`, `exit`).
* **Resume-Aware Chatbot**: Chat widget parsing user inquiries about developer skills and experience with suggestion pills.
* **GitHub & LeetCode Analytics**: Custom green contribution activity grid and problem-solving gauges.
* **Filterable Projects & Skills**: Dynamic search, active category selectors, and progress bars.
* **Inline Blog engine**: Dynamic blog articles list with clean modal-based Markdown rendering.
* **Secure API routing**: Zod-validated contact submissions, storing contacts via Prisma and alerting via Resend/Nodemailer SMTP.
* **Comprehensive SEO**: Configured meta structures, robots.txt, sitemaps, PWA manifests, and Google Font loaders.
* **Developer Workflows**: Automated lint checks, strict type audits, and GitHub actions CI/CD pipelines.

---

## 🛠 Tech Stack

- **Core**: Next.js 16 (App Router), React 19, TypeScript, Node.js
- **Styling**: Tailwind CSS v4, Lucide React, React Icons (FA6)
- **Animations**: Framer Motion, GSAP
- **3D Graphics**: Three.js, React Three Fiber (R3F), Drei
- **Data & DB**: Prisma Client v5 (PostgreSQL/MongoDB), Axios
- **Form & validation**: Zod
- **Query & state**: TanStack React Query, Zustand
- **Email Forwarding**: Resend SDK, Nodemailer SMTP

---

## 📂 Folder Structure

```text
portfolio/
├── .github/workflows/deploy.yml   # CI/CD deployment
├── app/                           # Next.js App Router
│   ├── api/                       # Contact, Blog, and Chat API routes
│   │   ├── contact/route.ts
│   │   ├── blog/route.ts
│   │   └── chat/route.ts
│   ├── layout.tsx                 # Core HTML and Layout configuration
│   ├── page.tsx                   # SPA section orchestrator
│   ├── globals.css                # Tailwind imports and theme variables
│   ├── fonts.ts                   # Google Fonts configurations
│   ├── metadata.ts                # Default metadata properties
│   ├── sitemap.ts                 # Dynamic sitemap generator
│   ├── robots.ts                  # Bot crawl configurations
│   └── manifest.ts                # PWA manifest setups
├── components/                    # View elements grouped by section
├── constants/                     # Shared navigation, links, and skill parameters
├── data/                          # Mock items for seed entries
├── hooks/                         # useScroll, useMouse, useIntersectionObserver, etc.
├── lib/                           # apiClient, email, firebase, and prisma client setups
├── prisma/                        # DB schema files
├── types/                         # TypeScript interfaces
├── utils/                         # Helper formats and scroll rules
├── proxy.ts                       # Next.js 16 Proxy layer
├── tsconfig.json                  # Strict TypeScript compiler options
└── tailwind.config.ts             # Tailwind design tokens bridge
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root based on the provided `.env.example`:

```bash
# Database Setup (PostgreSQL or MongoDB)
DATABASE_URL="postgresql://username:password@localhost:5432/portfolio?schema=public"
MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/portfolio"

# Firebase Public Client Setup
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project-id.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"

# Email Integration (Resend or SMTP Nodemailer)
RESEND_API_KEY="re_123456789"
EMAIL_HOST="smtp.example.com"
EMAIL_PORT=587
EMAIL_USER="your-email@example.com"
EMAIL_PASS="your-email-password"

# URL metadata
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

---

## 📦 Quick Start Installation

Follow these steps to run the portfolio website locally:

```bash
# 1. Clone or copy directory files, and install dependencies
npm install

# 2. Sync local Prisma Client files (requires databaseUrl configured or active schema)
npx prisma generate

# 3. Spin up the local Turbopack development server
npm run dev

# 4. Compile the optimized production build bundle
npm run build
```

The dev server will launch at `http://localhost:3000`.

---

## 🚢 Deployment Guidelines

### Deploying to Vercel
1. Link your git repository to Vercel.
2. Configure environmental variables from `.env` in the Vercel Project Dashboard.
3. Vercel will automatically build and serve the App Router build.

### CI/CD Pipelines
The pipeline in `.github/workflows/deploy.yml` runs automatically on pushes and pull requests to `main`, validating type safety (`npx tsc --noEmit`), lint styling (`npm run lint`), and compiler operations (`npm run build`).

---

## 📄 License
MIT License. Feel free to customize and launch!
