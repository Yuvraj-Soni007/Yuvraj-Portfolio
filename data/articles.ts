import { BlogPost } from "@/types";

export const technicalArticles: BlogPost[] = [
  {
    id: "blog-1",
    title: "Architecting Low-Latency AI Pipelines with Next.js & Python Workers",
    slug: "building-scalable-ai-pipelines",
    summary:
      "Architectural blueprint for decoupling Next.js API gateways from Python inference services—eliminating cold-start spikes via warm weights, Zod contracts, and payload-hash caching.",
    content: `## Why Decouple Next.js Gateways from ML Inference Workers

Modern AI products combine responsive React interfaces with compute-intensive tensor inference. Running PyTorch or TensorFlow weights inside the same serverless request lifecycle that renders pages causes memory pressure, cold-start latency spikes, and timeout failures under load.

A cleaner production architecture separates control-plane orchestration from compute-plane execution:
- **Next.js App Router BFF (Backend-for-Frontend)**: Enforces Zod schema validation, authentication, IP rate limiting, and response caching at the edge/API boundary.
- **Dedicated Python Inference Worker (Flask / PyTorch / TensorFlow)**: Keeps quantized model weights warm in process memory and serves batched forward passes over strict JSON contracts.

### 1. Eliminating Preprocessing & Cold-Start Bottlenecks

In computer vision and NLP systems—such as real-time 30 FPS facial expression detection or multi-column resume parsing—input normalization frequently dominates runtime cost:

- **Load weights once at worker startup** so individual HTTP requests avoid disk deserialization.
- **Disable autograd overhead** with \`torch.inference_mode()\` to cut memory allocations during forward passes.
- **Normalize tensors and text once** at the service boundary (e.g., resizing ROI crops to \`224x224\` or converting multi-column PDF layouts into structured markdown blocks prior to embedding).

\`\`\`python
@torch.inference_mode()
def predict_batch(tensors: torch.Tensor) -> list[float]:
    logits = model(tensors.to(DEVICE))
    probs = torch.softmax(logits, dim=-1)
    return probs.cpu().tolist()
\`\`\`

### 2. Deterministic Validation & Semantic Payload Caching

When users compare documents against recurring job descriptions or rubric targets, computing identical embeddings on every request wastes GPU/CPU cycles. Hashing normalized payloads at the Next.js gateway allows instant cache hits while validating inputs early with Zod:

\`\`\`ts
// Next.js App Router API Gateway boundary
const parsed = InferenceSchema.safeParse(await req.json());
if (!parsed.success) {
  return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
}
\`\`\`

### Engineering Takeaways

- Keep **Next.js routes stateless and schema-validated** for auth, persistence, and caching.
- Keep **Python workers warm and memory-bounded** inside isolated containers (\`--memory\`, \`--pids-limit\`, timeouts).
- Benchmark **end-to-end request latency** (upload + parse + inference), not model forward-pass timing in isolation.`,
    published: true,
    tags: ["AI", "Next.js", "PyTorch", "Architecture"],
    readingTime: "7 min read",
    createdAt: "2026-06-15T00:00:00.000Z",
    updatedAt: "2026-06-15T00:00:00.000Z",
  },
  {
    id: "blog-2",
    title: "Tailwind CSS v4: CSS-First Design Tokens & Dark UI Systems",
    slug: "tailwind-css-v4-style-engineering",
    summary:
      "Production notes on migrating dark-space interfaces to Tailwind CSS v4—using @theme inline tokens, the Oxide Rust compiler, and accessible motion restraint.",
    content: `## Moving Design Systems Directly into Native CSS

Tailwind CSS v4 replaces sprawling JavaScript theme configuration files with native CSS custom properties and the \`@theme\` directive. Rather than synchronizing duplicate color scales between JS config objects and stylesheets, CSS variables act as the single source of truth for both utilities and runtime styles.

### 1. Tokenizing Surface Hierarchy with @theme inline

In high-contrast dark interfaces, disciplined surface contrast (\`#050509\` base canvas vs \`#0B0B18\` elevated cards) and restrained brand accents (\`#8B5CF6\` purple, \`#268BFF\` electric blue, \`#21D4FD\` cyan) keep dense engineering portfolios scannable without hex drift across components:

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

### 2. Oxide Compiler Speed & Zero-Config Discovery

- **Rust-based Oxide engine**: Incremental style rebuilds during development complete in milliseconds even as component trees grow.
- **Automatic template scanning**: Tailwind v4 inspects source files automatically while honoring \`.gitignore\`, removing brittle content glob maintenance.
- **Native CSS primitives**: Built-in \`@layer\` cascade isolation, CSS nesting, and \`color-mix()\` simplify styling pipelines and trim PostCSS overhead.

### 3. Ergonomics & Restraint in Dark UI Engineering

Visual clarity comes from typography, alignment, and deliberate contrast—not heavy blur stacks on every element:
- Reserve **backdrop blur** strictly for sticky navigation bars and modal overlays where scrolling content passes behind.
- Separate stacked telemetry cards using crisp **1px surface borders** and subtle radial highlights that composite smoothly at 60 FPS.
- Guard all parallax and ambient glow motion with **\`prefers-reduced-motion\`** checks so accessibility stays non-negotiable.`,
    published: true,
    tags: ["CSS", "Tailwind v4", "Design Systems", "Next.js"],
    readingTime: "6 min read",
    createdAt: "2026-06-28T00:00:00.000Z",
    updatedAt: "2026-06-28T00:00:00.000Z",
  },
];
