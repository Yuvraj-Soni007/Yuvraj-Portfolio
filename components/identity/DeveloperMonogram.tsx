"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { memo } from "react";

interface DeveloperMonogramProps {
  imageUrl?: string;
  name?: string;
}

const DeveloperMonogram = memo(function DeveloperMonogram({
  imageUrl = "/images/yuvraj-profile.jpeg",
  name = "Yuvraj Soni",
}: DeveloperMonogramProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="relative flex items-center justify-center w-36 h-36 md:w-40 md:h-40 select-none"
      initial={false}
      animate={{ opacity: 1, scale: 1 }}
      aria-label={`${name} portrait`}
      role="img"
    >
      {/* Outer Rotating Gradient Ring */}
      <motion.svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 200 200"
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={shouldReduceMotion ? undefined : { repeat: Infinity, duration: 18, ease: "linear" }}
      >
        <defs>
          <linearGradient id="ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="55%" stopColor="#268BFF" />
            <stop offset="100%" stopColor="#21D4FD" />
          </linearGradient>
        </defs>
        <circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth="3"
          strokeDasharray="44 16 84 16"
          strokeLinecap="round"
        />
      </motion.svg>

      {/* Inner Atmospheric Ring */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 200 200">
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="rgba(38, 139, 255, 0.28)"
          strokeWidth="1.25"
        />
      </svg>

      {/* Central Portrait Circle */}
      <motion.div
        className="w-[108px] h-[108px] md:w-[120px] md:h-[120px] rounded-full border-2 border-[#8B5CF6]/50 bg-[#0B0B18] relative shadow-[0_0_36px_rgba(38,139,255,0.28)] overflow-hidden"
        whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
        animate={shouldReduceMotion ? undefined : { y: [0, -3, 0] }}
        transition={
          shouldReduceMotion
            ? undefined
            : {
                y: { repeat: Infinity, duration: 4.5, ease: "easeInOut" },
                scale: { duration: 0.25 },
              }
        }
      >
        <Image
          src={imageUrl}
          alt={name}
          fill
          priority
          sizes="(min-width: 768px) 120px, 108px"
          quality={90}
          className="object-cover object-[50%_18%] scale-105"
        />
        {/* Subtle edge ring blend */}
        <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-[#21D4FD]/25 bg-gradient-to-tr from-[#8B5CF6]/10 via-transparent to-[#21D4FD]/10 pointer-events-none" />
      </motion.div>
    </motion.div>
  );
});

export default DeveloperMonogram;
