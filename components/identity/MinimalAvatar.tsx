"use client";

import { motion } from "framer-motion";
import { memo } from "react";

const MinimalAvatar = memo(function MinimalAvatar() {
  return (
    <motion.div
      className="relative flex items-center justify-center w-36 h-36 select-none"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      aria-label="Minimal Developer Avatar Illustration"
      role="img"
    >
      <motion.svg
        className="w-full h-full"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
      >
        <defs>
          {/* Avatar Gradients */}
          <linearGradient id="avatar-bg" x1="0" y1="0" x2="200" y2="200">
            <stop offset="0%" stopColor="#1E1B4B" /> {/* Dark Indigo */}
            <stop offset="100%" stopColor="#09090B" /> {/* Matte Black */}
          </linearGradient>
          <linearGradient id="hoodie-grad" x1="50" y1="90" x2="150" y2="190">
            <stop offset="0%" stopColor="#8B5CF6" /> {/* Purple */}
            <stop offset="100%" stopColor="#4F46E5" /> {/* Indigo */}
          </linearGradient>
          <linearGradient id="laptop-glow" x1="100" y1="120" x2="100" y2="160">
            <stop offset="0%" stopColor="#C084FC" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer Circular Glass Border */}
        <circle cx="100" cy="100" r="95" stroke="rgba(139, 92, 246, 0.15)" strokeWidth="2" />
        <circle cx="100" cy="100" r="92" fill="url(#avatar-bg)" />

        {/* Developer Hoodie Silhouette */}
        {/* Shoulder base */}
        <path
          d="M45 165 C45 140, 70 125, 100 125 C130 125, 155 140, 155 165 C155 178, 150 190, 140 190 H60 C50 190, 45 178, 45 165 Z"
          fill="url(#hoodie-grad)"
          opacity="0.85"
        />
        {/* Hood outline */}
        <path
          d="M72 125 C72 85, 128 85, 128 125 C128 135, 118 145, 100 145 C82 145, 72 135, 72 125 Z"
          fill="#312E81"
        />
        {/* Hood Inner Shadow face cover */}
        <path
          d="M82 125 C82 100, 118 100, 118 125 C118 135, 110 140, 100 140 C90 140, 82 135, 82 125 Z"
          fill="#09090B"
        />

        {/* Laptop Outline */}
        <rect x="70" y="150" width="60" height="35" rx="3" fill="#1F2937" stroke="#374151" strokeWidth="1.5" />
        <line x1="70" y1="180" x2="130" y2="180" stroke="#4B5563" strokeWidth="2" />

        {/* Laptop Screen Glow Overlay */}
        <path d="M72 152 H128 L122 178 H78 Z" fill="url(#laptop-glow)" />

        {/* Floating Code Symbols */}
        {/* { } symbol */}
        <motion.text
          x="35"
          y="75"
          fill="#C084FC"
          fontSize="14"
          fontFamily="monospace"
          fontWeight="bold"
          animate={{ y: [75, 70, 75], opacity: [0.6, 0.9, 0.6] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
        >
          {"{"}
        </motion.text>
        <motion.text
          x="150"
          y="85"
          fill="#6366F1"
          fontSize="14"
          fontFamily="monospace"
          fontWeight="bold"
          animate={{ y: [85, 90, 85], opacity: [0.5, 0.8, 0.5] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        >
          {"}"}
        </motion.text>
        {/* </> symbol */}
        <motion.text
          x="145"
          y="135"
          fill="#3B82F6"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="bold"
          animate={{ y: [135, 131, 135], opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        >
          {"</>"}
        </motion.text>
        {/* ; symbol */}
        <motion.text
          x="45"
          y="125"
          fill="#A855F7"
          fontSize="14"
          fontFamily="monospace"
          fontWeight="bold"
          animate={{ y: [125, 129, 125], opacity: [0.4, 0.8, 0.4] }}
          transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
        >
          {";"}
        </motion.text>
      </motion.svg>
    </motion.div>
  );
});

export default MinimalAvatar;
