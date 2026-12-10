"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center">
      <h1 className="font-mono text-8xl font-black tracking-widest text-zinc-900 select-none">
        404
      </h1>
      <p className="mt-4 font-mono text-xs uppercase tracking-[0.25em] text-indigo-500">
        ERR_ROUTE_NOT_RESOLVED
      </p>
      <p className="mt-2 max-w-xs font-mono text-[11px] text-zinc-500 leading-relaxed">
        The system routing manager could not identify a component mapped to this path.
      </p>
      <Link
        href="/"
        className="mt-8 border border-zinc-800 bg-zinc-950 px-6 py-2 font-mono text-xs text-zinc-400 hover:bg-zinc-900 transition duration-200 hover:text-white"
      >
        RETURN_TO_BASE()
      </Link>
    </div>
  );
}
