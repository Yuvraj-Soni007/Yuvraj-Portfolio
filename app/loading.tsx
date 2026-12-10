"use client";

import { motion } from "framer-motion";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing spinner */}
        <motion.div
          className="h-24 w-24 rounded-full border border-t-purple-500 border-r-transparent border-b-indigo-500 border-l-transparent"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        />
        {/* Inner pulse element */}
        <motion.div
          className="absolute h-10 w-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 blur-[2px]"
          animate={{
            scale: [0.9, 1.15, 0.9],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        />
      </div>
      <motion.p
        className="mt-8 font-mono text-xs tracking-[0.2em] text-zinc-500 uppercase"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
      >
        Initializing System_
      </motion.p>
    </div>
  );
}
