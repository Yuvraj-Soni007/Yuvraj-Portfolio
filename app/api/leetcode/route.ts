import { NextResponse } from "next/server";
import { SOCIAL_LINKS } from "@/constants";

export interface LeetCodeStats {
  username: string;
  profileUrl: string;
  totalSolved: number;
  totalQuestions: number;
  easy: number;
  easyTotal: number;
  medium: number;
  mediumTotal: number;
  hard: number;
  hardTotal: number;
  ranking: number;
  streak: number;
  totalActiveDays: number;
  totalSubmissions: number;
  source: "live" | "snapshot";
}

const LEETCODE_USERNAME = "xDRi7ZBOEQ";
let cachedLiveStats: { data: LeetCodeStats; expiresAt: number } | null = null;

// Verified snapshot from https://leetcode.com/u/xDRi7ZBOEQ/
const SNAPSHOT_STATS: LeetCodeStats = {
  username: LEETCODE_USERNAME,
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

const LEETCODE_QUERY = `
query userProfile($username: String!) {
  matchedUser(username: $username) {
    username
    profile {
      ranking
    }
    submitStatsGlobal {
      acSubmissionNum {
        difficulty
        count
        submissions
      }
    }
    userCalendar {
      streak
      totalActiveDays
    }
  }
  allQuestionsCount {
    difficulty
    count
  }
}
`;

export async function GET() {
  if (cachedLiveStats && Date.now() < cachedLiveStats.expiresAt) {
    return NextResponse.json(cachedLiveStats.data);
  }

  try {
    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
      },
      body: JSON.stringify({
        query: LEETCODE_QUERY,
        variables: { username: LEETCODE_USERNAME },
      }),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(SNAPSHOT_STATS);
    }

    const payload = await response.json();
    const matched = payload?.data?.matchedUser;
    const allCounts: Array<{ difficulty: string; count: number }> =
      payload?.data?.allQuestionsCount ?? [];

    if (!matched) {
      return NextResponse.json(SNAPSHOT_STATS);
    }

    const acNums: Array<{ difficulty: string; count: number; submissions: number }> =
      matched?.submitStatsGlobal?.acSubmissionNum ?? [];

    const findAc = (diff: string) =>
      acNums.find((item) => item.difficulty === diff);
    const findTotal = (diff: string, fallback: number) =>
      allCounts.find((item) => item.difficulty === diff)?.count ?? fallback;

    const allAc = findAc("All");
    const easyAc = findAc("Easy");
    const mediumAc = findAc("Medium");
    const hardAc = findAc("Hard");

    const liveStats: LeetCodeStats = {
      username: matched.username ?? LEETCODE_USERNAME,
      profileUrl: SOCIAL_LINKS.leetcode,
      totalSolved: allAc?.count ?? SNAPSHOT_STATS.totalSolved,
      totalQuestions: findTotal("All", SNAPSHOT_STATS.totalQuestions),
      easy: easyAc?.count ?? SNAPSHOT_STATS.easy,
      easyTotal: findTotal("Easy", SNAPSHOT_STATS.easyTotal),
      medium: mediumAc?.count ?? SNAPSHOT_STATS.medium,
      mediumTotal: findTotal("Medium", SNAPSHOT_STATS.mediumTotal),
      hard: hardAc?.count ?? SNAPSHOT_STATS.hard,
      hardTotal: findTotal("Hard", SNAPSHOT_STATS.hardTotal),
      ranking: matched?.profile?.ranking ?? SNAPSHOT_STATS.ranking,
      streak: matched?.userCalendar?.streak ?? SNAPSHOT_STATS.streak,
      totalActiveDays:
        matched?.userCalendar?.totalActiveDays ?? SNAPSHOT_STATS.totalActiveDays,
      totalSubmissions: allAc?.submissions ?? SNAPSHOT_STATS.totalSubmissions,
      source: "live",
    };

    cachedLiveStats = { data: liveStats, expiresAt: Date.now() + 3600 * 1000 };
    return NextResponse.json(liveStats);
  } catch {
    return NextResponse.json(SNAPSHOT_STATS);
  }
}
