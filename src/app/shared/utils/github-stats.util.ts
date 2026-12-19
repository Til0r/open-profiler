import type {
  IGithubDay,
  IGithubLanguage,
  IGithubStats,
} from '@open-profiler/models/github-stats.model';

/*
 * Imports here must stay `import type`: `scripts/github-stats.mjs` loads this file with Node's
 * built-in type stripping, which cannot resolve the `@open-profiler/*` path aliases.
 */

const TOP_LANGUAGES = 5;
const DAYS_IN_WEEK = 7;

/** The fields used from `GET /users/{username}`. */
export interface IGithubUser {
  created_at: string;
  public_repos: number;
  followers: number;
}

/** The fields used from `GET /users/{username}/repos`. */
export interface IGithubRepo {
  fork: boolean;
  language: string | null;
  stargazers_count: number;
}

/** The fields used from the contributions calendar API. */
export interface IGithubCalendar {
  total: { lastYear: number };
  contributions: IGithubDay[];
}

/** Groups days into Sunday-first weeks and pads the first and last week with `null`. */
export function toWeeks(days: IGithubDay[]): (IGithubDay | null)[][] {
  if (!days.length) return [];

  const weeks: (IGithubDay | null)[][] = [];
  let week: (IGithubDay | null)[] = new Array<null>(
    new Date(`${days[0].date}T00:00:00Z`).getUTCDay(),
  ).fill(null);

  for (const day of days) {
    week.push({ date: day.date, count: day.count, level: day.level });
    if (week.length === DAYS_IN_WEEK) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) {
    weeks.push([...week, ...new Array<null>(DAYS_IN_WEEK - week.length).fill(null)]);
  }
  return weeks;
}

/** Share of own, non-fork repositories per main language, largest first. */
export function toLanguages(repos: IGithubRepo[]): IGithubLanguage[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.fork && repo.language)
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }

  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_LANGUAGES)
    .map(([name, count]) => ({ name, share: Math.round((count / total) * 100) }));
}

/** Turns the three API answers into the shape the page draws. */
export function buildGithubStats(
  username: string,
  user: IGithubUser,
  repos: IGithubRepo[],
  calendar: IGithubCalendar,
  now: Date = new Date(),
): IGithubStats {
  return {
    username,
    since: new Date(user.created_at).getUTCFullYear(),
    updatedAt: now.toISOString().slice(0, 10),
    repos: user.public_repos,
    stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    followers: user.followers,
    contributions: calendar.total.lastYear,
    languages: toLanguages(repos),
    weeks: toWeeks(calendar.contributions),
  };
}
