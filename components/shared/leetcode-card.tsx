"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, Zap, ExternalLink, Flame, CalendarDays } from "lucide-react";
import { SOCIAL_LINKS } from "@/constants";
import { apiClient } from "@/lib/api";
import type { LeetCodeStats } from "@/app/api/leetcode/route";

const INITIAL_CALENDAR: Record<string, number> = {
  "2026-09-21": 1,
  "2026-09-22": 2,
  "2026-09-23": 1,
  "2026-09-25": 2,
  "2026-09-26": 1,
  "2026-09-27": 2,
  "2026-09-28": 2,
  "2026-09-29": 1,
  "2026-09-30": 1,
  "2026-10-01": 3,
  "2026-10-02": 1,
  "2026-10-03": 1,
  "2026-10-05": 1,
  "2026-10-06": 1,
  "2026-10-07": 1,
  "2026-10-08": 1,
  "2026-10-09": 1,
  "2026-10-10": 1,
  "2026-10-11": 2,
  "2026-10-12": 1,
  "2026-10-13": 1,
  "2026-10-14": 1,
  "2026-10-15": 1,
  "2026-10-16": 1,
  "2026-10-17": 1,
  "2026-10-18": 1,
  "2026-10-19": 1,
  "2026-10-20": 1,
  "2026-10-21": 1,
  "2026-10-22": 1,
  "2026-10-23": 1,
  "2026-10-24": 1,
  "2026-10-25": 1,
  "2026-10-26": 1,
  "2026-10-27": 1,
  "2026-10-28": 1,
  "2026-10-29": 1,
  "2026-10-30": 1,
  "2026-10-31": 1,
  "2026-11-03": 2,
};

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
  ranking: 3170678,
  streak: 27,
  totalActiveDays: 40,
  totalSubmissions: 46,
  submissionCalendar: INITIAL_CALENDAR,
  source: "snapshot",
};

async function fetchLeetCodeStats(): Promise<LeetCodeStats> {
  const { data } = await apiClient.get<LeetCodeStats>("/leetcode");
  return data;
}

interface CalendarDayCell {
  date: string;
  count: number;
  isPad?: boolean;
}

/**
 * Builds an aligned Sun-Sat submission grid across the recent 20 weeks ending on latest calendar date.
 */
function buildLeetCodeWeeks(calendar: Record<string, number>, weeksCount = 24): CalendarDayCell[][] {
  const dates = Object.keys(calendar).sort();
  const latestIso = dates.length > 0 ? dates[dates.length - 1] : "2026-12-11";
  const anchor = new Date(`${latestIso}T00:00:00Z`);
  const today = new Date("2026-12-11T00:00:00Z");
  const endDate = anchor > today ? anchor : today;

  const totalDays = weeksCount * 7;
  const startDate = new Date(endDate.getTime() - (totalDays - 1) * 86400000);
  const leadingPad = startDate.getUTCDay();
  const trailingPad = 6 - endDate.getUTCDay();

  const items: CalendarDayCell[] = [];
  for (let i = 0; i < leadingPad; i++) {
    items.push({ date: `pad-start-${i}`, count: 0, isPad: true });
  }
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(startDate.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    items.push({ date: iso, count: calendar[iso] ?? 0 });
  }
  for (let i = 0; i < trailingPad; i++) {
    items.push({ date: `pad-end-${i}`, count: 0, isPad: true });
  }

  const weeks: CalendarDayCell[][] = [];
  for (let i = 0; i < items.length; i += 7) {
    const week = items.slice(i, i + 7);
    if (week.length === 7) weeks.push(week);
  }
  return weeks.slice(-weeksCount);
}

export default function LeetCodeCard() {
  const { data: stats = INITIAL_STATS } = useQuery({
    queryKey: ["leetcode-stats"],
    queryFn: fetchLeetCodeStats,
    initialData: INITIAL_STATS,
    staleTime: 1000 * 60 * 30,
  });

  const weeks = useMemo(
    () => buildLeetCodeWeeks(stats.submissionCalendar || INITIAL_CALENDAR, 24),
    [stats.submissionCalendar]
  );

  const getPercent = (val: number, max: number) => {
    if (!max) return 0;
    return Math.min(Math.round((val / max) * 100), 100);
  };

  const getSubmissionColor = (count: number) => {
    if (count >= 3) return "bg-[#21D4FD] border-[#21D4FD]/85 shadow-[0_0_6px_rgba(33,212,253,0.45)]";
    if (count === 2) return "bg-[#268BFF]/80 border-[#268BFF]/75";
    if (count === 1) return "bg-[#8B5CF6]/65 border-[#8B5CF6]/70";
    return "bg-[#121226] border-[#1B1B36]";
  };

  const solvedProgress = Math.min(stats.totalSolved / Math.max(stats.totalQuestions, 1), 1);
  const ringRadius = 28;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const visualArc = Math.max(solvedProgress, 0.14);

  return (
    <div className="rounded-[20px] border border-[#191930] bg-[#0B0B18] p-5 shadow-sm hover:border-[#268BFF]/40 transition-all duration-300 select-none flex flex-col justify-between">
      <div>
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

        {/* Real LeetCode Submission Activity Heatmap */}
        <div className="mt-4 pt-3 border-t border-[#191930]/80">
          <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-wider text-[#A1A1B5] mb-2">
            <span>Submission Calendar ({stats.totalSubmissions} AC Submissions)</span>
            <span>{stats.totalActiveDays} Active Days</span>
          </div>
          <div
            className="grid gap-[2px] w-full"
            style={{ gridTemplateColumns: `repeat(${Math.max(weeks.length, 1)}, minmax(0, 1fr))` }}
          >
            {weeks.map((week, cIdx) => (
              <div key={cIdx} className="grid grid-rows-7 gap-[2px]">
                {week.map((cell, rIdx) => (
                  <div
                    key={rIdx}
                    className={`aspect-square w-full rounded-[1.5px] border ${
                      cell.isPad ? "opacity-0 pointer-events-none" : getSubmissionColor(cell.count)
                    } transition-transform duration-150 hover:scale-125`}
                    title={
                      cell.isPad
                        ? undefined
                        : cell.count > 0
                        ? `${cell.count} submission${cell.count > 1 ? "s" : ""} on ${cell.date}`
                        : `No submissions on ${cell.date}`
                    }
                  />
                ))}
              </div>
            ))}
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
