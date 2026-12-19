#!/usr/bin/env node
/**
 * Fetches public GitHub numbers at build time and writes them to `config/github-stats.json`.
 * The page is prerendered from that file, so crawlers and the first paint need no request to GitHub;
 * in the browser, `GithubStatsService` then replaces these numbers with fresh ones.
 *
 * Sources: the GitHub REST API (profile, repositories) and `github-contributions-api.jogruber.de`
 * (the contribution calendar, which the REST API does not expose without a token).
 *
 * If a request fails the script keeps the existing file and exits with 0, so an offline or
 * rate-limited build still succeeds.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { isForced, isFresh } from './fresh.mjs';
import { buildGithubStats } from '../src/app/shared/utils/github-stats.util.ts';

const CONFIG_PATH = new URL('../config/open-profiler.config.json', import.meta.url);
const OUTPUT_PATH = new URL('../config/github-stats.json', import.meta.url);

const getJson = async (url) => {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
};

try {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const username = config.github?.username;
  if (!username) {
    console.log('github-stats: no "github.username" in the config, nothing to do.');
    process.exit(0);
  }

  if (!isForced() && (await isFresh(OUTPUT_PATH, username))) {
    console.log('github-stats: already refreshed today, skipped (use --force to download again).');
    process.exit(0);
  }

  const [user, repos, calendar] = await Promise.all([
    getJson(`https://api.github.com/users/${username}`),
    getJson(`https://api.github.com/users/${username}/repos?per_page=100&type=owner`),
    getJson(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`),
  ]);

  const stats = buildGithubStats(username, user, repos, calendar);

  await writeFile(OUTPUT_PATH, `${JSON.stringify(stats)}\n`);
  console.log(`github-stats: ${stats.contributions} contributions, ${stats.repos} repos.`);
} catch (error) {
  console.warn(`github-stats: kept the existing file (${error.message}).`);
}
