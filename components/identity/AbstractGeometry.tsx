"use client";

import { motion } from "framer-motion";
import { memo } from "react";

const AbstractGeometry = memo(function AbstractGeometry() {
  return (
    <motion.div
      className="relative flex items-center justify-center w-36 h-36 select-none"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      aria-label="Abstract Geometric Developer Identity Graphic"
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
          {/* Gradients */}
          <linearGradient id="geom-grad-1" x1="40" y1="40" x2="160" y2="160">
            <stop offset="0%" stopColor="#A855F7" /> {/* Purple */}
            <stop offset="50%" stopColor="#6366F1" /> {/* Indigo */}
            <stop offset="100%" stopColor="#06B6D4" /> {/* Electric Blue/Cyan */}
          </linearGradient>
          <linearGradient id="geom-grad-2" x1="160" y1="40" x2="40" y2="160">
            <stop offset="0%" stopColor="#EC4899" /> {/* Pink */}
            <stop offset="50%" stopColor="#A855F7" /> {/* Purple */}
            <stop offset="100%" stopColor="#4F46E5" /> {/* Indigo */}
          </linearGradient>
        </defs>

        {/* Rotated Outer Hexagon Wireframe */}
        <motion.polygon
          points="100,20 170,60 170,140 100,180 30,140 30,60"
          stroke="rgba(168, 85, 247, 0.15)"
          strokeWidth="1.5"
          fill="none"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
          style={{ transformOrigin: "100px 100px" }}
        />

        {/* Inner Counter-Rotated Hexagon */}
        <motion.polygon
          points="100,38 154,69 154,131 100,162 46,131 46,69"
          stroke="rgba(99, 102, 241, 0.2)"
          strokeWidth="1"
          fill="none"
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
          style={{ transformOrigin: "100px 100px" }}
        />

        {/* 3D Intersecting Cubes / Triangles */}
        <g strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Cube 1 (Left-top) */}
          <motion.path
            d="M100 100 L60 80 L60 40 L100 60 Z"
            fill="url(#geom-grad-1)"
            stroke="#09090B"
            whileHover={{ scale: 1.05 }}
          />
          <motion.path
            d="M100 100 L140 80 L140 40 L100 60 Z"
            fill="url(#geom-grad-2)"
            stroke="#09090B"
            whileHover={{ scale: 1.05 }}
          />
          {/* Cube base connector */}
          <motion.path
            d="M100 100 L60 120 L100 140 L140 120 Z"
            fill="rgba(168, 85, 247, 0.1)"
            stroke="url(#geom-grad-1)"
          />
        </g>

        {/* Centered Infinite Loop symbol */}
        <motion.path
          d="M75 100 C62 88, 52 108, 65 120 C78 132, 122 68, 135 80 C148 92, 138 112, 125 100 C112 88, 78 132, 65 120 C52 108, 62 88, 75 100"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="drop-shadow-[0_2px_8px_rgba(168,85,247,0.4)]"
          animate={{ strokeDashoffset: [0, 100] }}
          transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
          strokeDasharray="12 12"
        />

        {/* Small decorative triangles */}
        <polygon points="100,50 95,58 105,58" fill="#06B6D4" opacity="0.8" />
        <polygon points="60,115 55,123 65,123" fill="#EC4899" opacity="0.8" />
        <polygon points="140,115 135,123 145,123" fill="#A855F7" opacity="0.8" />
      </motion.svg>
    </motion.div>
  );
});

export default AbstractGeometry;
