"use client";

import { useState, useEffect } from "react";
import { Menu, X, Terminal } from "lucide-react";
import { NAVIGATION_ITEMS } from "@/constants";
import { useScroll } from "@/hooks/useScroll";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarProps {
  onTerminalToggle: () => void;
}

export default function Navbar({ onTerminalToggle }: NavbarProps) {
  const { y: scrollY } = useScroll();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  // Track active section in viewport
  useEffect(() => {
    const handleScrollActive = () => {
      const sections = NAVIGATION_ITEMS.map((item) => item.href);
      const scrollPos = window.scrollY + 150;

      for (const section of sections) {
        // All current nav items are page sections
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScrollActive, { passive: true });
    return () => window.removeEventListener("scroll", handleScrollActive);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (sectionId === "blog") {
      const el = document.getElementById("blog");
      if (el) {
        window.scrollTo({
          top: el.offsetTop - 80,
          behavior: "smooth",
        });
      }
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      window.scrollTo({
        top: element.offsetTop - 80,
        behavior: "smooth",
      });
    }
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 select-none",
        scrollY > 20
          ? "glassmorphism py-3 shadow-sm"
          : "bg-transparent py-5"
      )}
    >
      <div className="mx-auto max-w-7xl px-6 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          className="flex items-center gap-1.5 cursor-pointer font-mono font-bold text-sm tracking-widest text-[#F5F5FF] group shrink-0"
          aria-label="Scroll to top"
        >
          <span className="text-[#8B5CF6] group-hover:text-[#21D4FD] transition-colors">&lt;</span>
          <span>YS</span>
          <span className="text-[#8B5CF6] group-hover:text-[#21D4FD] transition-colors">/&gt;</span>
        </button>

        {/* Desktop Navigation Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-4 xl:gap-7">
          {NAVIGATION_ITEMS.map((item) => {
            const isActive = activeSection === item.href;
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className={cn(
                  "relative text-[11px] xl:text-xs font-mono tracking-wider uppercase transition-colors duration-200 cursor-pointer py-1 whitespace-nowrap",
                  isActive
                    ? "text-[#F5F5FF] font-semibold"
                    : "text-[#A1A1B5] hover:text-[#F5F5FF]"
                )}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#268BFF] to-[#21D4FD]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Control Actions (Terminal, Menu) */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Terminal Console activator */}
          <button
            type="button"
            onClick={onTerminalToggle}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#191930] bg-[#0B0B18]/80 hover:bg-[#13132B] hover:border-[#268BFF]/50 transition-colors text-[#A1A1B5] hover:text-[#21D4FD] cursor-pointer"
            aria-label="Open Terminal Shell"
          >
            <Terminal size={15} />
          </button>

          {/* Mobile & Tablet menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center lg:hidden rounded-lg border border-[#191930] bg-[#0B0B18]/80 text-[#A1A1B5] hover:text-[#F5F5FF] hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[60px] border-b border-[#191930] bg-[#050509]/95 backdrop-blur-md p-6 flex flex-col gap-3 lg:hidden shadow-2xl"
          >
            {NAVIGATION_ITEMS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className={cn(
                  "text-left font-mono text-xs uppercase tracking-widest py-2 px-3 rounded-lg transition-colors cursor-pointer",
                  activeSection === item.href
                    ? "text-[#F5F5FF] bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 font-bold"
                    : "text-[#A1A1B5] hover:text-[#F5F5FF] hover:bg-[#0B0B18]"
                )}
              >
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
