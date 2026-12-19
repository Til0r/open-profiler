import { Injectable } from '@angular/core';
import { GithubStatsConstant } from '@open-profiler/constants/github-stats.constant';
import { IGithubStats } from '@open-profiler/models/github-stats.model';
import {
  buildGithubStats,
  IGithubCalendar,
  IGithubRepo,
  IGithubUser,
} from '@open-profiler/utils/github-stats.util';

/** What is saved in `localStorage`: the numbers and when they were fetched. */
interface ICachedStats {
  at: number;
  stats: IGithubStats;
}

/**
 * Fresh GitHub numbers for the visitor's browser. The page is prerendered with the numbers from the
 * last build, so this only ever replaces them, and every failure (offline, rate limit, slow answer,
 * unexpected shape) resolves to `null` so the prerendered numbers stay on screen.
 *
 * The answer is kept in `localStorage` for `CACHE_TTL_MS`, which keeps a visitor well inside
 * GitHub's 60 unauthenticated requests per hour.
 */
@Injectable({ providedIn: 'root' })
export class GithubStatsService {
  async load(username: string): Promise<IGithubStats | null> {
    const cached = this.readCache(username);
    if (cached) return cached;

    try {
      const [user, repos, calendar] = await Promise.all([
        this.getJson<IGithubUser>(GithubStatsConstant.userUrl(username)),
        this.getJson<IGithubRepo[]>(GithubStatsConstant.reposUrl(username)),
        this.getJson<IGithubCalendar>(GithubStatsConstant.calendarUrl(username)),
      ]);
      if (!this.isValid(user, repos, calendar)) return null;

      const stats = buildGithubStats(username, user, repos, calendar);
      this.writeCache(username, stats);
      return stats;
    } catch {
      return null;
    }
  }

  private async getJson<T>(url: string): Promise<T> {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(GithubStatsConstant.REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`${url} answered ${response.status}`);
    return (await response.json()) as T;
  }

  /** The answers come from third parties, so check the fields the page relies on. */
  private isValid(user: IGithubUser, repos: IGithubRepo[], calendar: IGithubCalendar): boolean {
    return (
      typeof user?.public_repos === 'number' &&
      typeof user?.followers === 'number' &&
      typeof user?.created_at === 'string' &&
      Array.isArray(repos) &&
      typeof calendar?.total?.lastYear === 'number' &&
      Array.isArray(calendar?.contributions) &&
      calendar.contributions.length > 0
    );
  }

  private readCache(username: string): IGithubStats | null {
    try {
      const raw = localStorage.getItem(GithubStatsConstant.CACHE_KEY_PREFIX + username);
      const cached = raw ? (JSON.parse(raw) as ICachedStats) : null;
      const fresh = cached && Date.now() - cached.at < GithubStatsConstant.CACHE_TTL_MS;
      return fresh && cached.stats.username === username ? cached.stats : null;
    } catch {
      return null;
    }
  }

  private writeCache(username: string, stats: IGithubStats): void {
    try {
      const cached: ICachedStats = { at: Date.now(), stats };
      localStorage.setItem(GithubStatsConstant.CACHE_KEY_PREFIX + username, JSON.stringify(cached));
    } catch {
      // Storage full or blocked: the numbers still show, they are just fetched again next time.
    }
  }
}
