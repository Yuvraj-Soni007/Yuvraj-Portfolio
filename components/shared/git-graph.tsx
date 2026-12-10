"use client";

import { useEffect, useState } from "react";
import { GitBranch, Star, Terminal } from "lucide-react";

export default function GitGraph() {
  const [contributionGrid, setContributionGrid] = useState<number[][]>([]);

  // Generate mock contribution values after initial mount (hydration-safe & pure)
  useEffect(() => {
    const cols = 28;
    const rows = 7;
    const grid: number[][] = [];
    for (let c = 0; c < cols; c++) {
      const colData: number[] = [];
      for (let r = 0; r < rows; r++) {
        const weight = Math.random() > 0.3 ? Math.floor(Math.random() * 5) : 0;
        colData.push(weight);
      }
      grid.push(colData);
    }
    setContributionGrid(grid);
  }, []);

  const getCommitColor = (level: number) => {
    switch (level) {
      case 1:
        return "bg-[#8B5CF6]/20 border-[#8B5CF6]/25";
      case 2:
        return "bg-[#8B5CF6]/45 border-[#8B5CF6]/40";
      case 3:
        return "bg-[#268BFF]/70 border-[#268BFF]/50";
      case 4:
        return "bg-[#21D4FD]/85 border-[#21D4FD]/60";
      default:
        return "bg-[#121226] border-[#191930]";
    }
  };

  return (
    <div className="rounded-[20px] border border-border-primary bg-bg-card p-5 shadow-sm hover:shadow-md transition-all duration-300 select-none">
      <div className="flex items-center justify-between border-b border-divider pb-3 mb-4 font-mono text-[9px] uppercase tracking-wider text-text-muted">
        <div className="flex items-center gap-1.5">
          <Terminal size={11} /> Code Contributions
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><Star size={9} /> 482 Stars</span>
          <span className="flex items-center gap-1"><GitBranch size={9} /> 14 Repos</span>
        </div>
      </div>

      {/* Grid container */}
      <div className="flex gap-[3px] overflow-x-auto pb-2 scrollbar-none min-h-[88px]">
        {contributionGrid.map((col, cIdx) => (
          <div key={cIdx} className="flex flex-col gap-[3px]">
            {col.map((lvl, rIdx) => (
              <div
                key={rIdx}
                className={`h-[10px] w-[10px] rounded-[1.5px] border ${getCommitColor(lvl)} transition-all duration-200 hover:scale-115`}
                title={`${lvl === 0 ? "No" : lvl} commits`}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between font-mono text-[8px] text-text-muted mt-2.5">
        <div>1,482 commits in last 365 days</div>
        <div className="flex items-center gap-1">
          <span>Less</span>
          <div className="h-2 w-2 rounded bg-[#121226] border border-[#191930]" />
          <div className="h-2 w-2 rounded bg-[#8B5CF6]/20 border border-[#8B5CF6]/25" />
          <div className="h-2 w-2 rounded bg-[#8B5CF6]/45 border border-[#8B5CF6]/40" />
          <div className="h-2 w-2 rounded bg-[#268BFF]/70 border border-[#268BFF]/50" />
          <div className="h-2 w-2 rounded bg-[#21D4FD]/85 border border-[#21D4FD]/60" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
