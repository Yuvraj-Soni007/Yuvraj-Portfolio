import { BlogPost } from "@/types";

export const technicalArticles: BlogPost[] = [
  {
    id: "blog-1",
    title: "Building Scalable AI Pipelines with Next.js & PyTorch",
    slug: "building-scalable-ai-pipelines",
    summary:
      "How to decouple Next.js API gateways from Python inference workers for low-latency ML pipelines—covering tensor preprocessing, embedding caching, and container isolation.",
    content: `## Why Decouple Next.js from PyTorch Workers

Modern AI web applications combine fast, interactive React UIs with heavy tensor computation. Running large model inference inside the same serverless request lifecycle that serves UI pages causes cold-start spikes, memory exhaustion, and unpredictable latency.

The cleanest production pattern separates responsibilities into two distinct tiers:
- **Next.js App Router BFF (Backend-for-Frontend)**: Handles Zod request validation, authentication, rate limiting, and response caching.
- **Dedicated Python Inference Service (Flask / FastAPI + PyTorch / TensorFlow)**: Keeps compiled model weights warm in memory and executes batched tensor operations.

### 1. Eliminating Preprocessing & Cold-Start Bottlenecks

In real-time computer vision and NLP pipelines—such as facial expression classification at 30 FPS or semantic resume-to-job matching—preprocessing often consumes as much time as the forward pass itself.

- **Pre-load weights at worker boot** rather than inside route handlers so every request skips disk deserialization.
- **Disable gradient tracking** during PyTorch inference with \`torch.inference_mode()\` to reduce memory allocations and speed up execution.
- **Normalize inputs once** at the service boundary (e.g., resizing images to \`224x224\` or cleaning multi-column PDF text into structured markdown blocks before embedding).

\`\`\`python
@torch.inference_mode()
def predict_batch(tensors: torch.Tensor) -> list[float]:
    logits = model(tensors.to(DEVICE))
    probs = torch.softmax(logits, dim=-1)
    return probs.cpu().tolist()
\`\`\`

### 2. Semantic Caching & Deterministic API Contracts

Not every user prompt or document comparison needs a fresh model forward pass. Hashing normalized payloads (such as repeated job descriptions in an ATS matcher) lets the Next.js gateway return cached vector scores in under 10ms while keeping the Python worker free for novel inputs.

\`\`\`ts
// Next.js App Router API Gateway pattern
const parsed = InferenceSchema.safeParse(await req.json());
if (!parsed.success) {
  return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
}
\`\`\`

### Key Takeaways

- Keep your **Next.js layer thin and stateless** for validation, auth, and streaming.
- Keep **Python workers warm and containerized** with explicit memory and timeout bounds.
- Measure **end-to-end p95 latency** (upload + parse + inference), not just model forward-pass time.`,
    published: true,
    tags: ["AI", "Next.js", "PyTorch", "Architecture"],
    readingTime: "7 min read",
    createdAt: "2026-06-15T00:00:00.000Z",
    updatedAt: "2026-06-15T00:00:00.000Z",
  },
  {
    id: "blog-2",
    title: "Tailwind CSS v4: The Future of Style Engineering",
    slug: "tailwind-css-v4-style-engineering",
    summary:
      "A practical breakdown of Tailwind CSS v4's CSS-first @theme inline architecture, zero-runtime design tokens, Oxide engine speed, and dark-space UI ergonomics.",
    content: `## The Shift to CSS-First Design Systems

Tailwind CSS v4 replaces sprawling JavaScript config files with native CSS custom properties and the \`@theme\` directive. Instead of maintaining parallel token lists in \`tailwind.config.ts\` and \`globals.css\`, CSS variables become the single source of truth for both utility classes and runtime styling.

### 1. Mapping Design Tokens with @theme inline

In a dark space-inspired interface, consistent surface hierarchy (\`#050509\` primary canvas vs \`#0B0B18\` elevated cards) and controlled accent tokens (\`#8B5CF6\` purple, \`#268BFF\` electric blue, \`#21D4FD\` cyan) keep complex layouts cohesive without per-component hex sprawl.

\`\`\`css
@import "tailwindcss";

@theme inline {
  --color-background: var(--background);
  --color-secondary: var(--secondary);
  --color-primary: var(--primary);
  --color-electric-blue: var(--electric-blue);
  --color-cyan: var(--cyan);
}
\`\`\`

### 2. Oxide Engine Performance & Automatic Content Detection

- **Rust-powered Oxide parser**: Incremental CSS rebuilds during \`next dev\` complete in milliseconds, even across large component trees.
- **Zero manual content globs**: Tailwind v4 automatically discovers template files while respecting \`.gitignore\`, eliminating missed-class bugs.
- **Modern CSS primitives**: Built-in support for \`@layer\`, native CSS nesting, and \`color-mix()\` reduces PostCSS plugin overhead.

### 3. Restraint in Dark UI Engineering

Visual polish comes from hierarchy and contrast—not stacking heavy \`backdrop-blur\` on every card:
- Reserve **backdrop blur** for floating navigation bars and modals where scrolling content passes underneath.
- Use crisp **1px surface borders** and subtle radial rim glows to separate stacked cards cleanly at 60 FPS.
- Respect **\`prefers-reduced-motion\`** on every parallax and continuous glow transition so accessibility stays first-class.`,
    published: true,
    tags: ["CSS", "Tailwind v4", "Design Systems", "Next.js"],
    readingTime: "6 min read",
    createdAt: "2026-06-28T00:00:00.000Z",
    updatedAt: "2026-06-28T00:00:00.000Z",
  },
];
