/** One repository the user does not own, where at least one of their pull requests was merged. */
export interface IGithubContribution {
  /** `owner/name`. */
  repo: string;
  url: string;
  /** Path of the owner's picture, saved in `src/assets/contributions` at build time; `null` when there is none. */
  avatar: string | null;
  description: string | null;
  stars: number;
  language: string | null;
  /** Pull requests by the user that were merged into this repository. */
  mergedPrs: number;
  /** GitHub's pull request list, filtered to the user's merged pull requests. */
  prsUrl: string;
  /** ISO date (`YYYY-MM-DD`) of the most recent merge. */
  lastMergedAt: string;
}

/** Shape of `config/github-contributions.json`, written by `scripts/github-contributions.mjs`. */
export interface IGithubContributions {
  username: string;
  /** ISO date (`YYYY-MM-DD`) of the last refresh. */
  updatedAt: string;
  repos: IGithubContribution[];
}

/** Options for the Contributions section, set under `github.contributions` in the config. */
export interface IGithubContributionsOptions {
  /** Most repositories to show. Defaults to 6. */
  limit?: number;
}
