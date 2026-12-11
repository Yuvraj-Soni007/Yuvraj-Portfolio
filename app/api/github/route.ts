import { NextResponse } from "next/server";
import { SOCIAL_LINKS } from "@/constants";

export interface GitHubContributionCell {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubStats {
  username: string;
  profileUrl: string;
  publicRepos: number;
  totalStars: number;
  followers: number;
  totalContributions: number;
  cells: GitHubContributionCell[];
  source: "live" | "snapshot";
}

const GITHUB_USERNAME = "Yuvraj-Soni007";

// Verified active dates snapshot from https://github.com/Yuvraj-Soni007
const SNAPSHOT_ACTIVE_CELLS: Record<string, 1 | 2 | 3 | 4> = {
  "2026-03-31": 4,
  "2026-07-31": 1,
  "2026-08-09": 2,
  "2026-12-05": 1,
  "2026-12-06": 4,
  "2026-12-10": 1,
  "2026-12-11": 2,
};

function buildSnapshotCells(days = 365): GitHubContributionCell[] {
  const result: GitHubContributionCell[] = [];
  const today = new Date("2026-12-11T00:00:00Z");
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    result.push({ date: iso, level: SNAPSHOT_ACTIVE_CELLS[iso] ?? 0 });
  }
  return result;
}

const SNAPSHOT_STATS: GitHubStats = {
  username: GITHUB_USERNAME,
  profileUrl: SOCIAL_LINKS.github,
  publicRepos: 3,
  totalStars: 0,
  followers: 0,
  totalContributions: 20,
  cells: buildSnapshotCells(365),
  source: "snapshot",
};

let cachedGitHubStats: { data: GitHubStats; expiresAt: number } | null = null;

function buildGitHubHeaders(acceptJson = true): HeadersInit {
  const headers: Record<string, string> = {
    "User-Agent": "Yuvraj-Portfolio",
  };
  if (acceptJson) {
    headers.Accept = "application/vnd.github+json";
  }
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token && !token.includes("your_personal_access_token")) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function GET() {
  if (cachedGitHubStats && Date.now() < cachedGitHubStats.expiresAt) {
    return NextResponse.json(cachedGitHubStats.data);
  }

  try {
    const [userRes, reposRes, contribRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers: buildGitHubHeaders(true),
        signal: AbortSignal.timeout(4500),
        cache: "no-store",
      }),
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100`, {
        headers: buildGitHubHeaders(true),
        signal: AbortSignal.timeout(4500),
        cache: "no-store",
      }),
      fetch(`https://github.com/users/${GITHUB_USERNAME}/contributions`, {
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(4500),
        cache: "no-store",
      }),
    ]);

    if (!userRes.ok) {
      return NextResponse.json(SNAPSHOT_STATS);
    }

    const userJson = (await userRes.json()) as {
      login?: string;
      public_repos?: number;
      followers?: number;
    };

    const reposJson = reposRes.ok
      ? ((await reposRes.json()) as Array<{ stargazers_count?: number }>)
      : [];
    const totalStars = Array.isArray(reposJson)
      ? reposJson.reduce((sum, repo) => sum + (repo.stargazers_count ?? 0), 0)
      : SNAPSHOT_STATS.totalStars;

    let totalContributions = SNAPSHOT_STATS.totalContributions;
    let cells: GitHubContributionCell[] = SNAPSHOT_STATS.cells;

    if (contribRes.ok) {
      const html = await contribRes.text();
      const headingMatch = html.match(/([\d,]+)\s+contributions?\s+in the last year/i);
      if (headingMatch?.[1]) {
        const parsedCount = parseInt(headingMatch[1].replace(/,/g, ""), 10);
        if (!Number.isNaN(parsedCount)) {
          totalContributions = parsedCount;
        }
      }

      const parsedCells = [
        ...html.matchAll(
          /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"|data-level="(\d)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"/g
        ),
      ]
        .map((m) => ({
          date: m[1] || m[4],
          level: Math.min(Math.max(Number(m[2] ?? m[3]), 0), 4) as 0 | 1 | 2 | 3 | 4,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

      if (parsedCells.length > 0) {
        cells = parsedCells;
      }
    }

    const liveStats: GitHubStats = {
      username: userJson.login || GITHUB_USERNAME,
      profileUrl: SOCIAL_LINKS.github,
      publicRepos: userJson.public_repos ?? SNAPSHOT_STATS.publicRepos,
      totalStars,
      followers: userJson.followers ?? SNAPSHOT_STATS.followers,
      totalContributions,
      cells,
      source: "live",
    };

    cachedGitHubStats = { data: liveStats, expiresAt: Date.now() + 3600 * 1000 };
    return NextResponse.json(liveStats);
  } catch {
    return NextResponse.json(SNAPSHOT_STATS);
  }
}
