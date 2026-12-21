"use client";

import { useEffect, useRef, useState } from "react";
import { X, CornerDownLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SKILLS_DATA } from "@/constants";

interface TerminalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LogEntry {
  type: "input" | "output";
  text: string;
}

export default function Terminal({ isOpen, onClose }: TerminalProps) {
  const [inputVal, setInputVal] = useState("");
  const [history, setHistory] = useState<LogEntry[]>([
    { type: "output", text: "Welcome to AI_ENGINEER Core Console Terminal." },
    { type: "output", text: "Type 'help' to review supported terminal routines." }
  ]);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isOpen]);

  const handleCommand = (cmd: string) => {
    const cleanCmd = cmd.trim().toLowerCase();
    const newLogs: LogEntry[] = [{ type: "input", text: cmd }];

    switch (cleanCmd) {
      case "help":
        newLogs.push({
          type: "output",
          text: "Available commands:\n  about      - Biography summary\n  skills     - Technical capabilities checklist\n  projects   - Show main creations\n  contact    - Display links & email matrix\n  neofetch   - Render system stats sheet\n  clear      - Empty console log history\n  exit       - Shutdown terminal shell"
        });
        break;
      case "about":
        newLogs.push({
          type: "output",
          text: "Engineer Profile:\nHi! I'm Yuvraj Soni, a B.Tech CSE (AI/ML) student at VIT Bhopal (7.93 CGPA) & Floor Student Representative (FSR, Academic Year 2026–2027). I build scalable full-stack web & React Native apps, AI/ML systems, and UI/UX platforms — with internships at Queens Of Change Foundation, Zetheta Algorithms, and SWET, plus 42 LeetCode problems solved (27-day streak)."
        });
        break;
      case "skills":
        const skillList = SKILLS_DATA.map((s) => `  • ${s.name} (${s.category}) [Level: ${s.level}%]`).join("\n");
        newLogs.push({
          type: "output",
          text: `Current capabilities:\n${skillList}`
        });
        break;
      case "projects":
        newLogs.push({
          type: "output",
          text: "Projects Catalog:\nFeatured Projects: CodeForge (Docker-based online judge), ResumeAI (LLM-powered resume analyzer), CrackVision (CV crack detection pipeline), Sudoku Solver (Deep RL with DQN), Tomato Leaf Disease Detection (CNN + Flask), Facial Expression Recognition (MobileNetV3 at 30 FPS), ShopBot Diva (MERN e-commerce). Run 'help' for more commands."
        });
        break;
      case "contact":
        newLogs.push({
          type: "output",
          text: "Comms matrix:\n  Email: soniyuvi0987@gmail.com\n  Phone: +91-70568-08500\n  GitHub: https://github.com/Yuvraj-Soni007\n  LinkedIn: https://www.linkedin.com/in/yuvraj-soni007/\n  LeetCode: https://leetcode.com/u/xDRi7ZBOEQ/\n  X / Twitter: https://x.com/The_YuvrajSoni"
        });
        break;
      case "neofetch":
        newLogs.push({
          type: "output",
          text: "System Information:\n  User: Yuvraj Soni @ VIT Bhopal\n  Degree: B.Tech CSE (AI/ML)\n  CGPA: 7.93\n  Host: Portfolio NextJS v16 (Turbopack)\n  Shell: zsh (interactive)\n  Status: ONLINE (Secure Mode)"
        });
        break;
      case "clear":
        setHistory([]);
        setInputVal("");
        return;
      case "exit":
        onClose();
        setInputVal("");
        return;
      default:
        newLogs.push({
          type: "output",
          text: `Command not found: '${cleanCmd}'. Type 'help' to review supported terminal routines.`
        });
        break;
    }

    setHistory((prev) => [...prev, ...newLogs]);
    setInputVal("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputVal.trim()) {
      handleCommand(inputVal);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm select-none"
        >
          {/* Shell Box */}
          <motion.div
            initial={{ scale: 0.95, y: 15 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.35 }}
            className="w-full max-w-2xl rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden flex flex-col h-[420px]"
          >
            {/* Terminal bar */}
            <div className="flex items-center justify-between bg-zinc-900 border-b border-zinc-800/80 px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-[10px] text-zinc-500 tracking-wider">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
                <span className="ml-2">console@ai_engineer:~</span>
              </div>
              <button
                onClick={onClose}
                className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
                title="Close terminal shell"
              >
                <X size={14} />
              </button>
            </div>

            {/* Terminal Screen Logs */}
            <div className="flex-1 overflow-y-auto p-5 font-mono text-[11px] text-zinc-400 space-y-2.5 leading-relaxed selection:bg-zinc-800 selection:text-white">
              {history.map((log, idx) => (
                <div key={idx} className="whitespace-pre-wrap">
                  {log.type === "input" ? (
                    <div className="flex items-start gap-1 text-purple-400">
                      <span className="text-zinc-600">$</span>
                      <span>{log.text}</span>
                    </div>
                  ) : (
                    <div className="text-zinc-300 pl-3.5">{log.text}</div>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input bar */}
            <div className="border-t border-zinc-900 bg-zinc-950/80 px-5 py-3 flex items-center gap-2 font-mono text-[11px]">
              <span className="text-purple-500 font-bold select-none">$</span>
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type command e.g. neofetch..."
                className="flex-1 bg-transparent border-none outline-none text-zinc-200 placeholder:text-zinc-700"
                autoFocus
              />
              <CornerDownLeft size={10} className="text-zinc-600 select-none" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
