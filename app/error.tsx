"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an analytics service or logger
    console.error("Application Error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center">
      <div className="relative">
        <h2 className="font-mono text-2xl font-bold tracking-[0.2em] text-red-500 uppercase">
          [System_Error]
        </h2>
        <div className="absolute -inset-1 rounded bg-red-500/20 blur opacity-30" />
      </div>
      <p className="mt-4 max-w-md font-mono text-xs text-zinc-500 leading-relaxed">
        An unhandled execution exception occurred in the client application runtime. Details have been logged.
      </p>
      <button
        onClick={() => reset()}
        className="mt-8 border border-zinc-800 bg-zinc-950 px-6 py-2 font-mono text-xs text-zinc-400 hover:bg-zinc-900 transition duration-200 hover:text-white"
      >
        REBOOT_RUNTIME()
      </button>
    </div>
  );
}
