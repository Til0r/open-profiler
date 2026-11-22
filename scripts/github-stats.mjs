#!/usr/bin/env node
/**
 * Fetches public GitHub numbers once, at build time, and writes them to `config/github-stats.json`.
 * The page is prerendered from that file, so visitors and crawlers make no request to GitHub.
 *
 * Sources: the GitHub REST API (profile, repositories) and `github-contributions-api.jogruber.de`
 * (the contribution calendar, which the REST API does not expose without a token).
 *
 * If a request fails the script keeps the existing file and exits with 0, so an offline or
 * rate-limited build still succeeds.
 */
import { readFile, writeFile } from 'node:fs/promises';

const CONFIG_PATH = new URL('../config/open-profiler.config.json', import.meta.url);
const OUTPUT_PATH = new URL('../config/github-stats.json', import.meta.url);
const TOP_LANGUAGES = 5;
const DAYS_IN_WEEK = 7;

const getJson = async (url) => {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
};

/** Groups days into Sunday-first weeks and pads the first and last week with `null`. */
const toWeeks = (days) => {
  const weeks = [];
  let week = new Array(new Date(`${days[0].date}T00:00:00Z`).getUTCDay()).fill(null);
  for (const day of days) {
    week.push({ date: day.date, count: day.count, level: day.level });
    if (week.length === DAYS_IN_WEEK) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push([...week, ...new Array(DAYS_IN_WEEK - week.length).fill(null)]);
  return weeks;
};

/** Share of own, non-fork repositories per main language, largest first. */
const toLanguages = (repos) => {
  const counts = new Map();
  for (const repo of repos) {
    if (!repo.fork && repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_LANGUAGES)
    .map(([name, count]) => ({ name, share: Math.round((count / total) * 100) }));
};

try {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const username = config.github?.username;
  if (!username) {
    console.log('github-stats: no "github.username" in the config, nothing to do.');
    process.exit(0);
  }

  const [user, repos, calendar] = await Promise.all([
    getJson(`https://api.github.com/users/${username}`),
    getJson(`https://api.github.com/users/${username}/repos?per_page=100&type=owner`),
    getJson(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`),
  ]);

  const stats = {
    username,
    since: new Date(user.created_at).getUTCFullYear(),
    updatedAt: new Date().toISOString().slice(0, 10),
    repos: user.public_repos,
    stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    followers: user.followers,
    contributions: calendar.total.lastYear,
    languages: toLanguages(repos),
    weeks: toWeeks(calendar.contributions),
  };

  await writeFile(OUTPUT_PATH, `${JSON.stringify(stats)}\n`);
  console.log(`github-stats: ${stats.contributions} contributions, ${stats.repos} repos.`);
} catch (error) {
  console.warn(`github-stats: kept the existing file (${error.message}).`);
}
