"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, GitBranch, Star, Terminal, Users } from "lucide-react";
import { SOCIAL_LINKS } from "@/constants";
import { apiClient } from "@/lib/api";
import type { GitHubContributionCell, GitHubStats } from "@/app/api/github/route";

const SNAPSHOT_ACTIVE: Record<string, 1 | 2 | 3 | 4> = {
  "2026-03-31": 4,
  "2026-07-31": 1,
  "2026-08-09": 2,
  "2026-12-05": 1,
  "2026-12-06": 4,
  "2026-12-10": 1,
  "2026-12-11": 2,
};

function buildInitialCells(days = 280): GitHubContributionCell[] {
  const today = new Date("2026-12-11T00:00:00Z");
  const cells: GitHubContributionCell[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    cells.push({ date: iso, level: SNAPSHOT_ACTIVE[iso] ?? 0 });
  }
  return cells;
}

const INITIAL_GITHUB_STATS: GitHubStats = {
  username: "Yuvraj-Soni007",
  profileUrl: SOCIAL_LINKS.github,
  publicRepos: 3,
  totalStars: 0,
  followers: 0,
  totalContributions: 20,
  cells: buildInitialCells(280),
  source: "snapshot",
};

async function fetchGitHubStats(): Promise<GitHubStats> {
  const { data } = await apiClient.get<GitHubStats>("/github");
  return data;
}

/**
 * Aligns daily cells into Sunday-to-Saturday week columns (newest 38 weeks).
 */
function buildWeekColumns(cells: GitHubContributionCell[], maxWeeks = 38): GitHubContributionCell[][] {
  if (cells.length === 0) return [];
  const totalNeeded = maxWeeks * 7;
  const sliced = cells.slice(-totalNeeded);

  const firstDate = new Date(`${sliced[0].date}T00:00:00Z`);
  const lastDate = new Date(`${sliced[sliced.length - 1].date}T00:00:00Z`);
  const leadingPad = Number.isNaN(firstDate.getTime()) ? 0 : firstDate.getUTCDay();
  const trailingPad = Number.isNaN(lastDate.getTime()) ? 0 : 6 - lastDate.getUTCDay();

  const padded: Array<GitHubContributionCell | null> = [
    ...Array.from({ length: leadingPad }, () => null),
    ...sliced,
    ...Array.from({ length: trailingPad }, () => null),
  ];

  const weeks: GitHubContributionCell[][] = [];
  for (let i = 0; i < padded.length; i += 7) {
    const week = padded.slice(i, i + 7).map(
      (cell, dayIdx) => cell ?? { date: `pad-${i}-${dayIdx}`, level: 0 as const }
    );
    if (week.length === 7) weeks.push(week);
  }
  return weeks.slice(-maxWeeks);
}

export default function GitGraph() {
  const { data: stats = INITIAL_GITHUB_STATS } = useQuery({
    queryKey: ["github-stats"],
    queryFn: fetchGitHubStats,
    initialData: INITIAL_GITHUB_STATS,
    staleTime: 1000 * 60 * 30,
  });

  const weeks = useMemo(() => buildWeekColumns(stats.cells, 38), [stats.cells]);

  const getCommitColor = (level: number) => {
    switch (level) {
      case 1:
        return "bg-[#8B5CF6]/35 border-[#8B5CF6]/45";
      case 2:
        return "bg-[#8B5CF6]/65 border-[#8B5CF6]/70";
      case 3:
        return "bg-[#268BFF]/80 border-[#268BFF]/75";
      case 4:
        return "bg-[#21D4FD] border-[#21D4FD]/80 shadow-[0_0_6px_rgba(33,212,253,0.45)]";
      default:
        return "bg-[#121226] border-[#1B1B36]";
    }
  };

  return (
    <div className="rounded-[20px] border border-[#191930] bg-[#0B0B18] p-5 shadow-sm hover:border-[#8B5CF6]/40 transition-all duration-300 select-none flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#191930] pb-3 mb-3.5 font-mono text-[9px] uppercase tracking-wider text-[#A1A1B5]">
          <div className="flex items-center gap-1.5 text-[#F5F5FF]">
            <Terminal size={11} className="text-[#8B5CF6]" /> GitHub Contributions
          </div>
          <a
            href={stats.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[#21D4FD] hover:text-[#F5F5FF] transition-colors"
            title="Open GitHub Profile"
          >
            @{stats.username} <ExternalLink size={9} />
          </a>
        </div>

        {/* Live Profile Counts */}
        <div className="flex flex-wrap items-center gap-3 mb-3.5 font-mono text-[9px] text-[#A1A1B5]">
          <span className="inline-flex items-center gap-1 rounded-md border border-[#191930] bg-[#050509] px-2 py-0.5 text-[#F5F5FF]">
            <GitBranch size={9} className="text-[#8B5CF6]" /> {stats.publicRepos} Public Repos
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-[#191930] bg-[#050509] px-2 py-0.5 text-[#F5F5FF]">
            <Star size={9} className="text-[#21D4FD]" /> {stats.totalStars} Stars
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-[#191930] bg-[#050509] px-2 py-0.5">
            <Users size={9} className="text-[#268BFF]" /> {stats.followers} Followers
          </span>
        </div>

        {/* Chronological Real GitHub Contribution Heatmap */}
        <div
          className="grid gap-[2px] w-full py-1"
          style={{ gridTemplateColumns: `repeat(${Math.max(weeks.length, 1)}, minmax(0, 1fr))` }}
        >
          {weeks.map((week, cIdx) => (
            <div key={cIdx} className="grid grid-rows-7 gap-[2px]">
              {week.map((cell, rIdx) => {
                const isPad = cell.date.startsWith("pad-");
                return (
                  <div
                    key={rIdx}
                    className={`aspect-square w-full rounded-[1.5px] border ${
                      isPad ? "opacity-0 pointer-events-none" : getCommitColor(cell.level)
                    } transition-transform duration-150 hover:scale-125`}
                    title={
                      isPad
                        ? undefined
                        : cell.level > 0
                        ? `GitHub activity (level ${cell.level}) on ${cell.date}`
                        : `No contributions on ${cell.date}`
                    }
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#191930] pt-3 mt-4 font-mono text-[8px] text-[#A1A1B5]">
        <div>{stats.totalContributions} contributions in the last year</div>
        <div className="flex items-center gap-1">
          <span>Less</span>
          <div className="h-2 w-2 rounded-[1.5px] bg-[#121226] border border-[#1B1B36]" />
          <div className="h-2 w-2 rounded-[1.5px] bg-[#8B5CF6]/35 border-[#8B5CF6]/45" />
          <div className="h-2 w-2 rounded-[1.5px] bg-[#8B5CF6]/65 border-[#8B5CF6]/70" />
          <div className="h-2 w-2 rounded-[1.5px] bg-[#268BFF]/80 border-[#268BFF]/75" />
          <div className="h-2 w-2 rounded-[1.5px] bg-[#21D4FD]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
