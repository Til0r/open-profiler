/** One calendar day. `level` runs from 0 (no activity) to 4 (most active), as GitHub grades it. */
export interface IGithubDay {
  date: string;
  count: number;
  level: number;
}

export interface IGithubLanguage {
  name: string;
  /** Percentage of the user's own repositories whose main language this is. */
  share: number;
}

/** Shape of `config/github-stats.json`, written by `scripts/github-stats.mjs`. */
export interface IGithubStats {
  username: string;
  /** Year the account was created. */
  since: number;
  /** ISO date (`YYYY-MM-DD`) of the last refresh. */
  updatedAt: string;
  repos: number;
  stars: number;
  followers: number;
  /** Contributions in the last twelve months. */
  contributions: number;
  languages: IGithubLanguage[];
  /** Sunday-first weeks of seven cells; `null` pads the first and last week. */
  weeks: (IGithubDay | null)[][];
}
