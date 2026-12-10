"use client";

import { useQuery } from "@tanstack/react-query";
import { Award, Zap, ExternalLink, Flame, CalendarDays } from "lucide-react";
import { SOCIAL_LINKS } from "@/constants";
import { apiClient } from "@/lib/api";
import type { LeetCodeStats } from "@/app/api/leetcode/route";

const INITIAL_STATS: LeetCodeStats = {
  username: "xDRi7ZBOEQ",
  profileUrl: SOCIAL_LINKS.leetcode,
  totalSolved: 42,
  totalQuestions: 4137,
  easy: 11,
  easyTotal: 979,
  medium: 22,
  mediumTotal: 2160,
  hard: 9,
  hardTotal: 998,
  ranking: 3163786,
  streak: 27,
  totalActiveDays: 40,
  totalSubmissions: 46,
  source: "snapshot",
};

async function fetchLeetCodeStats(): Promise<LeetCodeStats> {
  const { data } = await apiClient.get<LeetCodeStats>("/leetcode");
  return data;
}

export default function LeetCodeCard() {
  const { data: stats = INITIAL_STATS } = useQuery({
    queryKey: ["leetcode-stats"],
    queryFn: fetchLeetCodeStats,
    initialData: INITIAL_STATS,
    staleTime: 1000 * 60 * 30,
  });

  const getPercent = (val: number, max: number) => {
    if (!max) return 0;
    return Math.min(Math.round((val / max) * 100), 100);
  };

  // Visual ring shows solved milestone progress cleanly
  const solvedProgress = Math.min(stats.totalSolved / Math.max(stats.totalQuestions, 1), 1);
  const ringRadius = 28;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const visualArc = Math.max(solvedProgress, 0.14);

  return (
    <div className="rounded-[20px] border border-[#191930] bg-[#0B0B18] p-5 shadow-sm hover:border-[#268BFF]/40 transition-all duration-300 select-none">
      <div className="flex items-center justify-between border-b border-[#191930] pb-3 mb-4 font-mono text-[9px] uppercase tracking-wider text-[#A1A1B5]">
        <div className="flex items-center gap-1.5 text-[#F5F5FF]">
          <Zap size={11} className="text-[#21D4FD]" /> LeetCode Problem Solving
        </div>
        <a
          href={stats.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[#21D4FD] hover:text-[#F5F5FF] transition-colors"
          title="Open LeetCode Profile"
        >
          @{stats.username} <ExternalLink size={9} />
        </a>
      </div>

      <div className="grid grid-cols-3 gap-4 items-center">
        {/* Circular Solved Highlight */}
        <div className="col-span-1 flex flex-col items-center justify-center relative">
          <svg className="w-16 h-16 transform -rotate-90">
            <circle
              cx="32"
              cy="32"
              r={ringRadius}
              className="stroke-[#131326] fill-none"
              strokeWidth="4.5"
            />
            <circle
              cx="32"
              cy="32"
              r={ringRadius}
              className="stroke-[#21D4FD] fill-none"
              strokeWidth="4.5"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringCircumference * (1 - visualArc)}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center font-mono">
            <span className="text-sm font-extrabold text-[#F5F5FF] leading-none">{stats.totalSolved}</span>
            <span className="text-[7px] text-[#A1A1B5] uppercase mt-0.5">Solved</span>
          </div>
        </div>

        {/* Difficulty Breakdown */}
        <div className="col-span-2 space-y-2.5 font-mono text-[9px]">
          <div className="space-y-1">
            <div className="flex justify-between text-[#F5F5FF]">
              <span>Easy</span>
              <span className="text-[#A1A1B5]">{stats.easy} / {stats.easyTotal}</span>
            </div>
            <div className="h-1 w-full bg-[#131326] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#21D4FD] rounded-full"
                style={{ width: `${Math.max(getPercent(stats.easy, stats.easyTotal), 4)}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[#F5F5FF]">
              <span>Medium</span>
              <span className="text-[#A1A1B5]">{stats.medium} / {stats.mediumTotal}</span>
            </div>
            <div className="h-1 w-full bg-[#131326] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#268BFF] rounded-full"
                style={{ width: `${Math.max(getPercent(stats.medium, stats.mediumTotal), 4)}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[#F5F5FF]">
              <span>Hard</span>
              <span className="text-[#A1A1B5]">{stats.hard} / {stats.hardTotal}</span>
            </div>
            <div className="h-1 w-full bg-[#131326] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#8B5CF6] rounded-full"
                style={{ width: `${Math.max(getPercent(stats.hard, stats.hardTotal), 4)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Streak, Active Days & Profile Link */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#191930] pt-3 mt-4 font-mono text-[8px] text-[#A1A1B5]">
        <span className="flex items-center gap-1">
          <Flame size={10} className="text-[#21D4FD]" /> {stats.streak}d Max Streak
        </span>
        <span className="flex items-center gap-1">
          <CalendarDays size={10} className="text-[#8B5CF6]" /> {stats.totalActiveDays} Active Days
        </span>
        <a
          href={stats.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[#A78BFA] hover:text-[#21D4FD] transition-colors"
        >
          <Award size={10} /> {stats.totalSolved} Solved Profile →
        </a>
      </div>
    </div>
  );
}
