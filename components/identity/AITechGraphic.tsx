"use client";

import { motion } from "framer-motion";
import { memo } from "react";

const AITechGraphic = memo(function AITechGraphic() {
  return (
    <motion.div
      className="relative flex items-center justify-center w-36 h-36 select-none"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      aria-label="Futuristic AI Neural Tech Graphic"
      role="img"
    >
      <motion.svg
        className="w-full h-full"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{ y: [0, -3, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
      >
        <defs>
          {/* AI Color Gradients */}
          <linearGradient id="ai-chip-grad" x1="75" y1="75" x2="125" y2="125">
            <stop offset="0%" stopColor="#A855F7" /> {/* Purple */}
            <stop offset="100%" stopColor="#6366F1" /> {/* Indigo */}
          </linearGradient>
          <radialGradient id="ai-glow" cx="100" cy="100" r="80" fx="100" fy="100">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Global Glow Background */}
        <circle cx="100" cy="100" r="80" fill="url(#ai-glow)" />

        {/* Outer Tech Orbit Ring */}
        <motion.circle
          cx="100"
          cy="100"
          r="90"
          stroke="rgba(99, 102, 241, 0.15)"
          strokeWidth="1.5"
          strokeDasharray="15 8 30 8"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
        />

        {/* Inner Tech Orbit Ring */}
        <motion.circle
          cx="100"
          cy="100"
          r="72"
          stroke="rgba(168, 85, 247, 0.12)"
          strokeWidth="1.2"
          strokeDasharray="40 10 20 10"
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
        />

        {/* Circuit Board Paths / Neural Nodes */}
        {/* Connection lines */}
        <g stroke="rgba(168, 85, 247, 0.25)" strokeWidth="1" strokeLinecap="round">
          {/* Central to outer nodes */}
          <line x1="100" y1="100" x2="60" y2="60" />
          <line x1="100" y1="100" x2="140" y2="60" />
          <line x1="100" y1="100" x2="140" y2="140" />
          <line x1="100" y1="100" x2="60" y2="140" />
          <line x1="100" y1="100" x2="100" y2="45" />
          <line x1="100" y1="100" x2="100" y2="155" />
        </g>

        {/* Digital Brain / Chip in Center */}
        <rect
          x="82"
          y="82"
          width="36"
          height="36"
          rx="6"
          fill="url(#ai-chip-grad)"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          className="shadow-lg"
        />
        {/* Inner core pattern */}
        <circle cx="100" cy="100" r="8" fill="#09090B" />
        <circle cx="100" cy="100" r="4" fill="#6366F1" />

        {/* Rotating Core Ring */}
        <motion.circle
          cx="100"
          cy="100"
          r="26"
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth="1"
          strokeDasharray="6 4"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
        />

        {/* Neural Network Nodes */}
        {/* Node 1 */}
        <circle cx="60" cy="60" r="5" fill="#3B82F6" stroke="#09090B" strokeWidth="1" />
        <circle cx="60" cy="60" r="2.5" fill="#FFFFFF" />
        {/* Node 2 */}
        <circle cx="140" cy="60" r="5" fill="#8B5CF6" stroke="#09090B" strokeWidth="1" />
        <circle cx="140" cy="60" r="2.5" fill="#FFFFFF" />
        {/* Node 3 */}
        <circle cx="140" cy="140" r="5" fill="#EC4899" stroke="#09090B" strokeWidth="1" />
        <circle cx="140" cy="140" r="2.5" fill="#FFFFFF" />
        {/* Node 4 */}
        <circle cx="60" cy="140" r="5" fill="#10B981" stroke="#09090B" strokeWidth="1" />
        <circle cx="60" cy="140" r="2.5" fill="#FFFFFF" />
        {/* Node 5 */}
        <circle cx="100" cy="45" r="4" fill="#F59E0B" stroke="#09090B" strokeWidth="1" />
        {/* Node 6 */}
        <circle cx="100" cy="155" r="4" fill="#06B6D4" stroke="#09090B" strokeWidth="1" />

        {/* Traveling Data Packets (Glowing Nodes moving along circuits) */}
        <motion.circle
          cx="100"
          cy="100"
          r="3"
          fill="#FFFFFF"
          className="blur-[0.5px]"
          animate={{
            cx: [100, 60, 100, 140, 100],
            cy: [100, 60, 100, 140, 100],
          }}
          transition={{
            repeat: Infinity,
            duration: 5,
            ease: "easeInOut",
          }}
        />
        <motion.circle
          cx="100"
          cy="100"
          r="3"
          fill="#E0F2FE"
          className="blur-[0.5px]"
          animate={{
            cx: [100, 140, 100, 60, 100],
            cy: [100, 60, 100, 140, 100],
          }}
          transition={{
            repeat: Infinity,
            duration: 6,
            ease: "easeInOut",
          }}
        />
      </motion.svg>
    </motion.div>
  );
});

export default AITechGraphic;
