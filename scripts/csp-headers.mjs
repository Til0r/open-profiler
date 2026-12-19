/**
 * Adds `script-src` to the Content-Security-Policy in the built `_headers` file.
 *
 * The prerendered HTML has inline scripts (theme bootstrap, Angular event dispatch). A CSP that
 * allows them by hash keeps inline injection blocked, and recomputing the hashes on every build
 * means they never go stale. JSON data blocks (`ld+json`, `ng-state`) never execute, so they are skipped.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DIST_DIR = 'dist/open-profiler/browser';
const POLICY_LINE = /^(\s*Content-Security-Policy:\s*)(.*)$/m;
const EXECUTABLE_TYPE = /javascript|module/i;

/** Paths (relative to `dir`) of every HTML page in the built site, in any folder. */
export function findHtmlFiles(dir) {
  return readdirSync(dir, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith('.html'));
}

/** CSP hash sources (`'sha256-...'`) for every inline script in the HTML that the browser would run. */
export function collectScriptHashes(html) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc\s*=/.test(attrs) || !body.trim()) continue;
    const type = attrs.match(/\btype\s*=\s*"([^"]+)"/)?.[1];
    if (type && !EXECUTABLE_TYPE.test(type)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
  return hashes;
}

/** Puts `script-src 'self' <hashes>` in front of the policy line of a `_headers` file. */
export function withScriptSrc(headers, hashes) {
  if (!POLICY_LINE.test(headers)) throw new Error('No Content-Security-Policy line in _headers');
  const scriptSrc = `script-src 'self' ${[...hashes].join(' ')}`.trim();
  return headers.replace(POLICY_LINE, (_, head, rest) => `${head}${scriptSrc}; ${rest}`);
}

function main() {
  const hashes = new Set();
  const pages = findHtmlFiles(DIST_DIR);
  for (const file of pages) {
    for (const hash of collectScriptHashes(readFileSync(`${DIST_DIR}/${file}`, 'utf8')))
      hashes.add(hash);
  }

  const headersPath = `${DIST_DIR}/_headers`;
  writeFileSync(headersPath, withScriptSrc(readFileSync(headersPath, 'utf8'), hashes));
  console.log(
    `CSP: ${hashes.size} inline script hash(es) from ${pages.length} page(s) added to _headers`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
