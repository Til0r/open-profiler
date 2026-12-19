#!/usr/bin/env node
/**
 * Finds the repositories you do not own where your pull requests were merged, and writes them to
 * `config/github-contributions.json`. The page is prerendered from that file.
 *
 * Source: the GitHub search API (`is:merged`, `-user:<you>`), then one request per repository for its
 * description and stars. Unauthenticated search allows 10 requests a minute, which is plenty for a
 * build; set `GITHUB_TOKEN` (the Actions workflow does) for higher limits.
 *
 * Repositories listed in `config/contributions.hidden.txt` are dropped before anything is written.
 * The owner's picture of each repository is saved in `src/assets/contributions`, so visitors never
 * load it from GitHub; pictures nobody uses any more are deleted.
 * The script logs what it found and what it hid. If a request fails it keeps the existing file and
 * exits with 0, so an offline or rate-limited build still succeeds.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { isForced, isFresh } from './fresh.mjs';
import {
  buildGithubContributions,
  isHidden,
  parseHiddenList,
  repoFromApiUrl,
} from '../src/app/shared/utils/github-contributions.util.ts';

const CONFIG_PATH = new URL('../config/open-profiler.config.json', import.meta.url);
const OUTPUT_PATH = new URL('../config/github-contributions.json', import.meta.url);
const HIDDEN_PATH = new URL('../config/contributions.hidden.txt', import.meta.url);
const AVATAR_DIR = new URL('../src/assets/contributions/', import.meta.url);
/** Where the page finds a saved picture, relative to the site root. */
const AVATAR_URL_PREFIX = './assets/contributions/';
const AVATAR_SIZE = 96;
const IMAGE_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};
const PAGE_SIZE = 100;

const headers = { Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

/** Saves an owner's picture and returns the path the page uses for it. */
const saveAvatar = async (owner) => {
  const url = new URL(owner.avatar_url);
  url.searchParams.set('s', String(AVATAR_SIZE));
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);

  const extension = IMAGE_EXTENSIONS[(response.headers.get('content-type') ?? '').split(';')[0]];
  if (!extension) throw new Error(`${url} is not a PNG, JPEG, WebP or GIF`);

  const file = `${owner.login.toLowerCase()}.${extension}`;
  await mkdir(AVATAR_DIR, { recursive: true });
  await writeFile(new URL(file, AVATAR_DIR), Buffer.from(await response.arrayBuffer()));
  return `${AVATAR_URL_PREFIX}${file}`;
};

const getJson = async (url) => {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
};

try {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const username = config.github?.username;
  if (!username) {
    console.log('github-contributions: no "github.username" in the config, nothing to do.');
    process.exit(0);
  }

  if (!isForced() && (await isFresh(OUTPUT_PATH, username))) {
    console.log(
      'github-contributions: already refreshed today, skipped (use --force to download again).',
    );
    process.exit(0);
  }

  const query = encodeURIComponent(`author:${username} type:pr is:merged -user:${username}`);
  const search = await getJson(
    `https://api.github.com/search/issues?q=${query}&sort=updated&per_page=${PAGE_SIZE}`,
  );

  const hiddenList = await readFile(HIDDEN_PATH, 'utf8').then(parseHiddenList, () => []);
  const found = [
    ...new Set(search.items.map((pr) => repoFromApiUrl(pr.repository_url)).filter(Boolean)),
  ];
  const hidden = found.filter((name) => isHidden(name, hiddenList));
  const names = found.filter((name) => !hidden.includes(name));
  const pullRequests = search.items.filter((pr) =>
    names.includes(repoFromApiUrl(pr.repository_url)),
  );

  const counts = new Map();
  for (const pr of search.items) {
    const name = repoFromApiUrl(pr.repository_url);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const describe = (name) => `${name} (${counts.get(name)})`;

  // Log 1: everything GitHub reports as a merged contribution, with the number of pull requests.
  console.log(
    `github-contributions: found ${found.length}: ${found.map(describe).join(', ') || 'none'}`,
  );
  // Log 2: what the hidden file removed, and entries that matched nothing (usually a typo).
  console.log(`github-contributions: hidden ${hidden.length}: ${hidden.join(', ') || 'none'}`);
  const unused = hiddenList.filter((entry) => !found.some((name) => isHidden(name, [entry])));
  if (unused.length)
    console.log(
      `github-contributions: unused entries in contributions.hidden.txt: ${unused.join(', ')}`,
    );

  const settled = await Promise.allSettled(
    names.map((name) => getJson(`https://api.github.com/repos/${name}`)),
  );
  const repos = settled
    .filter((result) => result.status === 'fulfilled')
    .map((result) => result.value);

  // A failed lookup (a rate limit, say) must not wipe what the last run already knew about a
  // repository, so fall back to the previous file for those and say so.
  const previous = await readFile(OUTPUT_PATH, 'utf8').then(
    (text) => new Map(JSON.parse(text).repos.map((entry) => [entry.repo.toLowerCase(), entry])),
    () => new Map(),
  );
  const fetched = new Set(repos.map((repo) => repo.full_name.toLowerCase()));
  const reused = [];
  for (const name of names) {
    const old = previous.get(name.toLowerCase());
    if (fetched.has(name.toLowerCase()) || !old) continue;
    repos.push({
      full_name: old.repo,
      html_url: old.url,
      description: old.description,
      stargazers_count: old.stars,
      language: old.language,
    });
    reused.push(name);
  }
  const lost = names.filter((name) => !fetched.has(name.toLowerCase()) && !reused.includes(name));
  if (reused.length)
    console.log(`github-contributions: kept previous details for ${reused.join(', ')}`);
  if (lost.length) console.log(`github-contributions: no details available for ${lost.join(', ')}`);

  // Pictures: download one per owner; where that fails, keep the one saved by an earlier run.
  const owners = new Map(
    repos.filter((repo) => repo.owner).map((repo) => [repo.owner.login, repo.owner]),
  );
  const saved = new Map();
  const downloads = await Promise.allSettled(
    [...owners.values()].map(async (owner) => saved.set(owner.login, await saveAvatar(owner))),
  );
  const failedDownloads = downloads.filter((result) => result.status === 'rejected');
  if (failedDownloads.length)
    console.log(`github-contributions: ${failedDownloads.length} picture(s) not downloaded`);

  const avatars = {};
  for (const name of names) {
    const repo = repos.find((entry) => entry.full_name.toLowerCase() === name.toLowerCase());
    const old = previous.get(name.toLowerCase())?.avatar;
    const fresh = repo?.owner && saved.get(repo.owner.login);
    const keep =
      old && existsSync(new URL(old.slice(AVATAR_URL_PREFIX.length), AVATAR_DIR)) ? old : null;
    if (fresh ?? keep) avatars[name.toLowerCase()] = fresh ?? keep;
  }

  const contributions = buildGithubContributions(
    username,
    pullRequests,
    repos,
    new Date(),
    avatars,
  );
  await writeFile(OUTPUT_PATH, `${JSON.stringify(contributions, null, 2)}\n`);

  // Delete pictures nobody refers to now, such as those of repositories that were hidden.
  const used = new Set(Object.values(avatars).map((path) => path.slice(AVATAR_URL_PREFIX.length)));
  const files = await readdir(AVATAR_DIR).catch(() => []);
  const stale = files.filter((file) => !used.has(file));
  await Promise.all(stale.map((file) => unlink(new URL(file, AVATAR_DIR))));
  console.log(
    `github-contributions: ${used.size} picture(s) saved${stale.length ? `, ${stale.length} removed` : ''}.`,
  );
  console.log(`github-contributions: wrote ${contributions.repos.length} repositories.`);
} catch (error) {
  console.warn(`github-contributions: kept the existing file (${error.message}).`);
}
