import type {
  IGithubContribution,
  IGithubContributions,
  IGithubContributionsOptions,
} from '@open-profiler/models/github-contributions.model';

/*
 * Imports here must stay `import type`: `scripts/github-contributions.mjs` loads this file with
 * Node's built-in type stripping, which cannot resolve the `@open-profiler/*` path aliases.
 */

/** Repositories kept in the data file; the page shows fewer (see `DEFAULT_LIMIT`). */
const MAX_STORED = 30;
const DEFAULT_LIMIT = 6;
const REPOS_URL_PREFIX = 'https://api.github.com/repos/';

/** The fields used from a pull request returned by the search API. */
export interface IGithubPullRequest {
  repository_url: string;
  closed_at: string | null;
}

/** The fields used from `GET /repos/{owner}/{repo}`. */
export interface IGithubRepoInfo {
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  /** Who owns the repository, with the address of their picture. */
  owner?: { login: string; avatar_url: string };
}

const EMOJI = /\p{Extended_Pictographic}|\u200d|\ufe0f/gu;
const SHORTCODE = /:[a-z0-9_+-]+:/gi;
const MARKDOWN_LINK = /\[([^\]]+)\]\([^)]*\)/g;
const MARKDOWN_MARKS = /[*`~#>]+/g;
/** A colon, semicolon or pipe that separates two phrases (a colon inside "10:30" or "https://" does not match). */
const PHRASE_BREAK = /\s*(?::\s+|[;|]\s*)/g;

/**
 * Makes a repository description read like the rest of the page: no emoji, `:shortcodes:`, Markdown
 * marks or odd separators. A colon, semicolon or pipe becomes a sentence break, and the text ends
 * with a full stop. GitHub descriptions are free text, and many are written as a slogan with an
 * emoji or a "name: tagline" header. Returns `null` when nothing is left.
 */
export function cleanDescription(text: string | null | undefined): string | null {
  if (!text) return null;

  const cleaned = text
    .replace(MARKDOWN_LINK, '$1')
    .replace(SHORTCODE, ' ')
    .replace(EMOJI, '')
    .replace(MARKDOWN_MARKS, '')
    .replace(PHRASE_BREAK, (_match, offset: number, whole: string) =>
      offset + _match.length >= whole.length ? '' : '. ',
    )
    .replace(/(?<=\. )([a-z])/g, (letter) => letter.toUpperCase())
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,:;|\-–]+|[\s,:;|\-–]+$/g, '')
    .replace(/\.{2,}/g, '.');

  if (!cleaned) return null;
  return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
}

/** `owner/name` from an API repository URL, or `null` when the URL is not one. */
export function repoFromApiUrl(url: string): string | null {
  return url.startsWith(REPOS_URL_PREFIX) ? url.slice(REPOS_URL_PREFIX.length) : null;
}

/**
 * Groups merged pull requests by repository and joins each group with the repository's details.
 * The most contributed-to repositories come first; ties go to the one with more stars. A repository
 * whose details could not be fetched still appears, with the fields it lacks left empty. `avatars`
 * maps a repository (`owner/name`, lowercase) to the saved picture of its owner.
 */
export function buildGithubContributions(
  username: string,
  pullRequests: IGithubPullRequest[],
  repos: IGithubRepoInfo[],
  now: Date = new Date(),
  avatars: Readonly<Record<string, string>> = {},
): IGithubContributions {
  const info = new Map(repos.map((repo) => [repo.full_name.toLowerCase(), repo]));
  const groups = new Map<string, { name: string; count: number; last: string }>();

  for (const pr of pullRequests) {
    const name = repoFromApiUrl(pr.repository_url);
    if (!name) continue;

    const merged = (pr.closed_at ?? '').slice(0, 10);
    const group = groups.get(name.toLowerCase()) ?? { name, count: 0, last: '' };
    group.count += 1;
    if (merged > group.last) group.last = merged;
    groups.set(name.toLowerCase(), group);
  }

  const entries: IGithubContribution[] = [...groups.entries()].map(([key, group]) => {
    const repo = info.get(key);
    const name = repo?.full_name ?? group.name;
    return {
      repo: name,
      url: repo?.html_url ?? `https://github.com/${name}`,
      avatar: avatars[key] ?? null,
      description: cleanDescription(repo?.description),
      stars: repo?.stargazers_count ?? 0,
      language: repo?.language ?? null,
      mergedPrs: group.count,
      prsUrl: `https://github.com/${name}/pulls?q=${encodeURIComponent(`is:pr is:merged author:${username}`)}`,
      lastMergedAt: group.last,
    };
  });

  entries.sort((a, b) => b.mergedPrs - a.mergedPrs || b.stars - a.stars);

  return {
    username,
    updatedAt: now.toISOString().slice(0, 10),
    repos: entries.slice(0, MAX_STORED),
  };
}

/**
 * Entries of the hidden file: one `owner/name` or `owner` per line. Blank lines and everything after
 * a `#` are ignored, and matching ignores case.
 */
export function parseHiddenList(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.replace(/#.*/, '').trim().toLowerCase())
    .filter(Boolean);
}

/** Whether a repository (`owner/name`) is covered by an entry of the hidden list. */
export function isHidden(repo: string, hidden: string[]): boolean {
  const name = repo.toLowerCase();
  return hidden.includes(name) || hidden.includes(name.split('/')[0]);
}

/** Applies the `limit` option from the config to the stored repositories. */
export function selectContributions(
  contributions: IGithubContributions,
  options: IGithubContributionsOptions = {},
): IGithubContribution[] {
  return contributions.repos.slice(0, Math.max(0, options.limit ?? DEFAULT_LIMIT));
}
