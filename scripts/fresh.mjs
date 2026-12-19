/**
 * Lets the GitHub scripts skip a download they already did today.
 *
 * Unauthenticated GitHub requests are limited to 60 an hour, and a build used to spend about eleven
 * of them, so a few builds in a row ran dry and the later ones lost data. A file refreshed today
 * for the same user is good enough; `--force` (or `FORCE_REFRESH=1`) downloads anyway.
 */
import { readFile } from 'node:fs/promises';

/** Whether the JSON file at `path` was written today for `username`. */
export async function isFresh(path, username, today = new Date().toISOString().slice(0, 10)) {
  try {
    const data = JSON.parse(await readFile(path, 'utf8'));
    return data.username === username && data.updatedAt === today;
  } catch {
    return false;
  }
}

/** Whether the caller asked to download regardless of freshness. */
export function isForced(argv = process.argv, env = process.env) {
  return argv.includes('--force') || env.FORCE_REFRESH === '1';
}
