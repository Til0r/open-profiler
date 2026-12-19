import type { IGithubContributionsOptions } from './github-contributions.model';

/** Settings for the GitHub sections. */
export interface GithubModel {
  /** GitHub user name; `scripts/github-stats.mjs` and `scripts/github-contributions.mjs` fetch data for it. */
  username: string;
  /**
   * The Contributions section lists repositories you do not own where your pull requests were merged.
   * It shows by default; set `false` to hide it, or pass options to trim the list. To keep a repository
   * out of the page, list it in `config/contributions.hidden.txt`.
   */
  contributions?: boolean | IGithubContributionsOptions;
}
