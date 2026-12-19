/**
 * Publishes the prerendered "not found" page as `404.html`.
 *
 * Angular renders the `/404` route to `404/index.html`. Cloudflare serves unknown addresses from a
 * file named `404.html` (`assets.notFoundHandling: '404-page'`), so the build moves it there. The
 * folder is removed so `/404/` does not also answer with a normal 200.
 */
import { existsSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST_DIR = 'dist/open-profiler/browser';

/** Moves `<dist>/404/index.html` to `<dist>/404.html`. Returns `false` when the page was not built. */
export function publishNotFoundPage(dist) {
  const rendered = join(dist, '404', 'index.html');
  if (!existsSync(rendered)) return false;

  renameSync(rendered, join(dist, '404.html'));
  rmSync(join(dist, '404'), { recursive: true, force: true });
  return true;
}

function main() {
  if (!publishNotFoundPage(DIST_DIR)) throw new Error(`${DIST_DIR}/404/index.html was not built`);
  console.log('not-found: published 404.html');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
