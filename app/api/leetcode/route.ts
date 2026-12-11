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
  submissionCalendar: Record<string, number>;
  source: "live" | "snapshot";
}

const LEETCODE_USERNAME = "xDRi7ZBOEQ";
let cachedLiveStats: { data: LeetCodeStats; expiresAt: number } | null = null;

// Verified daily submission calendar from https://leetcode.com/u/xDRi7ZBOEQ/
const SNAPSHOT_CALENDAR: Record<string, number> = {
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
  ranking: 3170678,
  streak: 27,
  totalActiveDays: 40,
  totalSubmissions: 46,
  submissionCalendar: SNAPSHOT_CALENDAR,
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
      submissionCalendar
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

    const parsedCalendar: Record<string, number> = {};
    try {
      const rawCal = JSON.parse(matched?.userCalendar?.submissionCalendar || "{}") as Record<
        string,
        number
      >;
      for (const [ts, count] of Object.entries(rawCal)) {
        const isoDate = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
        parsedCalendar[isoDate] = (parsedCalendar[isoDate] ?? 0) + Number(count);
      }
    } catch {
      // Fall back to snapshot calendar if malformed
    }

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
      submissionCalendar:
        Object.keys(parsedCalendar).length > 0 ? parsedCalendar : SNAPSHOT_CALENDAR,
      source: "live",
    };

    cachedLiveStats = { data: liveStats, expiresAt: Date.now() + 3600 * 1000 };
    return NextResponse.json(liveStats);
  } catch {
    return NextResponse.json(SNAPSHOT_STATS);
  }
}
