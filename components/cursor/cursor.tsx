"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export default function CustomCursor() {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const shouldReduceMotion = useReducedMotion();
  const [clicked, setClicked] = useState(false);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth springs for outer glow tracker
  const ringX = useSpring(mouseX, { damping: 35, stiffness: 350 });
  const ringY = useSpring(mouseY, { damping: 35, stiffness: 350 });

  useEffect(() => {
    if (isMobile || shouldReduceMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleMouseDown = () => setClicked(true);
    const handleMouseUp = () => setClicked(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isClickable =
        target.tagName === "A" ||
        target.tagName === "BUTTON" ||
        target.closest("button") ||
        target.closest("a") ||
        target.classList.contains("cursor-pointer") ||
        target.getAttribute("role") === "button";
      setHovered(!!isClickable);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, [mouseX, mouseY, isMobile, shouldReduceMotion]);

  if (isMobile || shouldReduceMotion) return null;

  return (
    <>
      {/* Dynamic Cursor Glow element (Fixed background cursor follower) */}
      <motion.div
        className="cursor-glow-element"
        style={{
          x: ringX,
          y: ringY,
          position: "fixed",
          translateX: "-50%",
          translateY: "-50%",
          zIndex: 0,
        }}
      />

      {/* Outer Glowing Ring */}
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 -ml-4 -mt-4 rounded-full border border-[#8B5CF6]/25 pointer-events-none z-[9999] bg-[#8B5CF6]/5 dark:mix-blend-screen"
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: clicked ? 0.8 : hovered ? 1.4 : 1,
          borderColor: hovered ? "rgba(33, 212, 253, 0.7)" : "rgba(139, 92, 246, 0.28)",
          backgroundColor: hovered ? "rgba(38, 139, 255, 0.12)" : "rgba(139, 92, 246, 0.03)",
        }}
        transition={{ type: "spring", stiffness: 450, damping: 30 }}
      />
      {/* Inner Dot */}
      <motion.div
        className="fixed top-0 left-0 w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full bg-[#268BFF] pointer-events-none z-[9999] dark:mix-blend-screen"
        style={{ x: mouseX, y: mouseY }}
        animate={{
          scale: clicked ? 0.6 : hovered ? 0.8 : 1,
          backgroundColor: hovered ? "#21D4FD" : "#8B5CF6",
        }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </>
  );
}
