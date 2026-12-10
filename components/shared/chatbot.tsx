"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Bot, Sparkles, FileText, Code, Check, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";
import { projectsData } from "@/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const CHAT_SUGGESTIONS = [
  "What is your tech stack?",
  "Tell me about your projects",
  "Where have you worked?",
  "How can I contact you?"
] as const;

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "ats" | "recommender" | "code">("chat");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Hello! I am Yuvraj's AI Assistant. Feel free to ask me any questions about his qualifications, projects, or experience!"
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // ATS Demo States
  const [jobDescription, setJobDescription] = useState("We are looking for a Software Engineer specializing in Python, OpenCV, and React to build computer vision pipelines and full-stack web applications.");
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [atsFeedback, setAtsFeedback] = useState<string[]>([]);
  const [matchedKeywords, setMatchedKeywords] = useState<string[]>([]);
  const [missingKeywords, setMissingKeywords] = useState<string[]>([]);

  // Recommender States
  const [prefRole, setPrefRole] = useState("AI/ML");
  const [recommendedProject, setRecommendedProject] = useState<typeof projectsData[number] | null>(null);

  // Code Gen States
  const [codePrompt, setCodePrompt] = useState("Docker Sandbox Launcher");
  const [generatedCode, setGeneratedCode] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, activeTab]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isProcessing) return;

    const updatedMessages = [...messages, { role: "user", content: text } as ChatMessage];
    setMessages(updatedMessages);
    setInputVal("");
    setIsProcessing(true);

    try {
      const { data } = await apiClient.post<ChatMessage>("/chat", {
        messages: updatedMessages,
      });
      setMessages((prev) => [...prev, data]);
    } catch (err) {
      console.error(err);
      toast.error("Failed to retrieve chat response.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend(inputVal);
  };

  // Run Mock ATS matching
  const runAtsAnalysis = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const jdLower = jobDescription.toLowerCase();
      const keywords = [
        "python",
        "opencv",
        "react",
        "react native",
        "docker",
        "tensorflow",
        "pytorch",
        "node.js",
        "flask",
        "mongodb",
        "mysql",
        "llms",
        "nlp",
        "figma",
      ];
      const matched = keywords.filter(kw => jdLower.includes(kw));
      const missing = keywords.filter(kw => !jdLower.includes(kw));

      // Calculate score based on matches
      const score = Math.min(65 + matched.length * 4, 99);
      setAtsScore(score);
      setMatchedKeywords(matched);
      setMissingKeywords(missing.slice(0, 3));

      // Generate context-aware feedback
      const feedback = [
        `Strong match for ${matched.join(", ")} skills.`,
        score > 85 ? "Excellent ATS match score! Profile aligns closely with JD requirements." : "Good alignment. Review recommended certificates to bridge gaps."
      ];
      setAtsFeedback(feedback);
      setIsProcessing(false);
      toast.success("ATS Analysis completed.");
    }, 1200);
  };

  // Project Recommender
  const runRecommendation = () => {
    setIsProcessing(true);
    setTimeout(() => {
      let rec = projectsData[0]; // CodeForge default
      if (prefRole === "AI/ML") {
        rec = projectsData.find(p => p.tags.includes("LLMs") || p.tags.includes("TensorFlow") || p.tags.includes("Deep Learning")) || projectsData[1];
      } else if (prefRole === "Computer Vision") {
        rec = projectsData.find(p => p.tags.includes("OpenCV") || p.tags.includes("Computer Vision")) || projectsData[2];
      } else if (prefRole === "Full Stack") {
        rec = projectsData.find(p => p.tags.includes("MERN") || p.tags.includes("React") || p.tags.includes("FastAPI")) || projectsData[0];
      }
      setRecommendedProject(rec);
      setIsProcessing(false);
      toast.success("Project recommended successfully.");
    }, 800);
  };

  // Interactive Code Generator
  const runCodeGenerator = (prompt: string) => {
    setCodePrompt(prompt);
    setIsGenerating(true);
    setGeneratedCode("");
    
    let targetCode = "";
    if (prompt === "Docker Sandbox Launcher") {
      targetCode = `import docker\n\ndef run_sandboxed(code_path):\n    client = docker.from_env()\n    # Drop all capabilities for security\n    container = client.containers.run(\n        "sandbox-runtime",\n        command=f"python /workspace/sub.py",\n        network_mode="none",\n        cap_drop=["ALL"],\n        mem_limit="256m",\n        volumes={code_path: {'bind': '/workspace', 'mode': 'ro'}},\n        detach=True\n    )\n    return container.wait()`;
    } else if (prompt === "SVM Crack Classifier") {
      targetCode = `from sklearn.svm import SVC\nimport cv2\n\ndef train_classifier(features, labels):\n    # SVM with RBF Kernel for boundary estimation\n    clf = SVC(kernel='rbf', C=1.0, gamma='scale')\n    clf.fit(features, labels)\n    return clf`;
    } else if (prompt === "ATS Embeddings Matcher") {
      targetCode = `from sentence_transformers import SentenceTransformer, util\n\ndef check_similarity(resume, jd):\n    model = SentenceTransformer('all-MiniLM-L6-v2')\n    emb1 = model.encode(resume)\n    emb2 = model.encode(jd)\n    return util.cos_sim(emb1, emb2).item()`;
    }

    let i = 0;
    const interval = setInterval(() => {
      if (i < targetCode.length) {
        setGeneratedCode(prev => prev + targetCode.charAt(i));
        i += 3; // stream 3 chars at a time for speed
      } else {
        clearInterval(interval);
        setIsGenerating(false);
      }
    }, 20);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 select-none">
      {/* Floating Toggle Bubble Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary hover:bg-brand-hover text-white shadow-md cursor-pointer border border-purple-500/20 hover:scale-105 transition-all duration-300 shadow-purple-500/20"
        aria-label="Toggle Assistant Chatbot"
      >
        {isOpen ? <X size={18} /> : <MessageSquare size={18} />}
      </button>

      {/* Floating chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ type: "spring", duration: 0.35 }}
            className="absolute bottom-16 right-0 w-80 md:w-96 h-[500px] rounded-[24px] border border-border-primary bg-bg-card shadow-lg flex flex-col overflow-hidden"
          >
            {/* Header Tabs */}
            <div className="flex bg-bg-secondary border-b border-divider p-2 gap-1 select-none">
              <button
                onClick={() => setActiveTab("chat")}
                className={cn(
                  "flex-1 py-1.5 rounded-lg font-mono text-[9px] uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer",
                  activeTab === "chat" ? "bg-brand-primary text-white" : "text-text-muted hover:bg-bg-primary"
                )}
              >
                <Bot size={10} /> Chat
              </button>
              <button
                onClick={() => setActiveTab("ats")}
                className={cn(
                  "flex-1 py-1.5 rounded-lg font-mono text-[9px] uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer",
                  activeTab === "ats" ? "bg-brand-primary text-white" : "text-text-muted hover:bg-bg-primary"
                )}
              >
                <FileText size={10} /> ATS Match
              </button>
              <button
                onClick={() => setActiveTab("recommender")}
                className={cn(
                  "flex-1 py-1.5 rounded-lg font-mono text-[9px] uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer",
                  activeTab === "recommender" ? "bg-brand-primary text-white" : "text-text-muted hover:bg-bg-primary"
                )}
              >
                <Sparkles size={10} /> Recommend
              </button>
              <button
                onClick={() => setActiveTab("code")}
                className={cn(
                  "flex-1 py-1.5 rounded-lg font-mono text-[9px] uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer",
                  activeTab === "code" ? "bg-brand-primary text-white" : "text-text-muted hover:bg-bg-primary"
                )}
              >
                <Code size={10} /> Code Gen
              </button>
            </div>

            {/* TAB 1: Chat interface */}
            {activeTab === "chat" && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5 flex flex-col bg-bg-primary">
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col max-w-[80%] ${
                        msg.role === "user" ? "self-end items-end" : "self-start items-start"
                      }`}
                    >
                      <div
                        className={`rounded-xl p-3 text-xs leading-relaxed font-sans shadow-sm ${
                          msg.role === "user"
                            ? "bg-brand-primary text-white rounded-tr-none"
                            : "bg-bg-card text-text-body rounded-tl-none border border-border-primary"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {isProcessing && (
                    <div className="self-start text-[10px] font-mono text-text-muted animate-pulse pl-1">
                      Analyzing queries...
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                <div className="border-t border-divider bg-bg-card p-4 space-y-3">
                  {messages.length === 1 && (
                    <div className="flex flex-wrap gap-1.5 pb-1">
                      {CHAT_SUGGESTIONS.map((sug) => (
                        <button
                          key={sug}
                          onClick={() => handleSend(sug)}
                          className="px-2.5 py-1 rounded bg-bg-card border border-border-primary text-[9px] font-mono text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-colors cursor-pointer"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 border border-border-primary bg-bg-secondary px-3 py-2 rounded-lg text-xs font-mono">
                    <input
                      type="text"
                      value={inputVal}
                      onChange={(e) => setInputVal(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Ask a question..."
                      className="flex-1 bg-transparent border-none outline-none text-text-body placeholder:text-text-light"
                      disabled={isProcessing}
                    />
                    <button
                      onClick={() => handleSend(inputVal)}
                      className="text-text-muted hover:text-brand-primary transition-colors cursor-pointer"
                      disabled={isProcessing}
                    >
                      <Send size={12} />
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: ATS Matcher Demo */}
            {activeTab === "ats" && (
              <div className="flex-1 p-4 bg-bg-primary overflow-y-auto space-y-4">
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-brand-primary mb-1">
                    Interactive Resume Matcher
                  </h3>
                  <p className="text-[11px] text-text-body dark:text-zinc-400 font-sans leading-relaxed">
                    Compare Yuvraj's resume against any Job Description to check score & fit.
                  </p>
                </div>

                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full h-24 p-3 border border-border-primary bg-bg-card rounded-xl text-xs font-sans focus:outline-none focus:border-brand-primary text-text-body"
                  placeholder="Paste job description here..."
                />

                <Button
                  onClick={runAtsAnalysis}
                  disabled={isProcessing}
                  className="w-full text-xs font-mono uppercase tracking-wider py-4 bg-brand-primary text-white hover:bg-brand-hover cursor-pointer"
                >
                  {isProcessing ? "Comparing Embeddings..." : "Match Resume"}
                </Button>

                {atsScore !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-bg-card border border-border-primary rounded-xl space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-divider pb-2">
                      <span className="font-mono text-xs text-text-muted uppercase">ATS FIT SCORE</span>
                      <span className="text-lg font-bold font-mono text-brand-primary">{atsScore}%</span>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-mono uppercase text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Check size={10} /> Matched keywords
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {matchedKeywords.map(kw => (
                          <span key={kw} className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">{kw}</span>
                        ))}
                        {matchedKeywords.length === 0 && <span className="text-[10px] text-text-light font-sans">None</span>}
                      </div>
                    </div>

                    {missingKeywords.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="text-[10px] font-mono uppercase text-red-500/80 flex items-center gap-1">
                          Potential gaps
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {missingKeywords.map(kw => (
                            <span key={kw} className="text-[9px] font-mono px-2 py-0.5 rounded bg-red-500/5 text-red-500/70 border border-red-500/10">{kw}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {atsFeedback.map((fb, idx) => (
                      <p key={idx} className="text-[11px] text-text-body dark:text-zinc-400 font-sans leading-relaxed">
                        • {fb}
                      </p>
                    ))}
                  </motion.div>
                )}
              </div>
            )}

            {/* TAB 3: Project Recommender */}
            {activeTab === "recommender" && (
              <div className="flex-1 p-4 bg-bg-primary overflow-y-auto space-y-4">
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-brand-primary mb-1">
                    AI Project Advisor
                  </h3>
                  <p className="text-[11px] text-text-body dark:text-zinc-400 font-sans leading-relaxed">
                    Select a target role, and the system recommends the most relevant project.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                    Target Domain
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {["AI/ML", "Computer Vision", "Full Stack"].map((role) => (
                      <button
                        key={role}
                        onClick={() => setPrefRole(role)}
                        className={cn(
                          "py-2 rounded-lg font-mono text-[9px] uppercase border cursor-pointer transition-all",
                          prefRole === role
                            ? "bg-brand-primary text-white border-brand-primary"
                            : "bg-bg-card border-border-primary text-text-muted hover:border-brand-primary"
                        )}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={runRecommendation}
                  disabled={isProcessing}
                  className="w-full text-xs font-mono uppercase tracking-wider py-4 bg-brand-primary text-white hover:bg-brand-hover cursor-pointer"
                >
                  {isProcessing ? "Filtering Index..." : "Recommend Best Match"}
                </Button>

                {recommendedProject && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-bg-card border border-border-primary rounded-xl space-y-3"
                  >
                    <div>
                      <span className="font-mono text-[9px] uppercase text-brand-primary">RECOMMENDED BUILD</span>
                      <h4 className="text-xs font-bold text-text-secondary dark:text-zinc-200 mt-0.5">{recommendedProject.title}</h4>
                    </div>
                    <p className="text-[11px] text-text-body dark:text-zinc-400 font-sans leading-relaxed">
                      {recommendedProject.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {recommendedProject.tags.slice(0, 3).map(t => (
                        <span key={t} className="text-[9px] font-mono px-2 py-0.5 rounded bg-brand-light dark:bg-zinc-900 border border-brand-accent-light dark:border-zinc-800 text-brand-primary">{t}</span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {/* TAB 4: Code Gen Playground */}
            {activeTab === "code" && (
              <div className="flex-1 p-4 bg-bg-primary overflow-y-auto space-y-4">
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-brand-primary mb-1">
                    AI Code Generator
                  </h3>
                  <p className="text-[11px] text-text-body dark:text-zinc-400 font-sans leading-relaxed">
                    Generate production snippets representing Yuvraj's core project logic.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                    Select Snippet Model
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {["Docker Sandbox Launcher", "SVM Crack Classifier", "ATS Embeddings Matcher"].map((prompt) => (
                      <button
                        key={prompt}
                        disabled={isGenerating}
                        onClick={() => runCodeGenerator(prompt)}
                        className={cn(
                          "py-2 px-3 text-left rounded-lg font-mono text-[10px] border cursor-pointer transition-all flex items-center justify-between",
                          codePrompt === prompt
                            ? "bg-brand-primary text-white border-brand-primary"
                            : "bg-bg-card border-border-primary text-text-muted hover:border-brand-primary"
                        )}
                      >
                        <span>{prompt}</span>
                        <ArrowRight size={10} />
                      </button>
                    ))}
                  </div>
                </div>

                {generatedCode && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-1.5"
                  >
                    <span className="font-mono text-[9px] uppercase text-zinc-500">Generated Code Playground</span>
                    <pre className="p-4 rounded-xl bg-zinc-950 text-[9px] text-zinc-300 font-mono overflow-x-auto leading-relaxed border border-zinc-900 max-h-48 overflow-y-auto">
                      <code>{generatedCode}</code>
                    </pre>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
