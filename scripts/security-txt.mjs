/**
 * Writes `.well-known/security.txt` (RFC 9116) into the built site.
 *
 * It is generated, not stored in the repository, for two reasons: the contact comes from the config,
 * so a fork never publishes someone else's address, and `Expires` must stay under a year away, which
 * a build on every deploy guarantees.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DIST_DIR = 'dist/open-profiler/browser';
const VALID_DAYS = 365;

/** The text of the file, or `null` when the config has no contact address. */
export function buildSecurityTxt({ mail, siteUrl, now = new Date() }) {
  if (!mail) return null;

  const expires = new Date(now.getTime() + VALID_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const lines = [`Contact: mailto:${mail}`, `Expires: ${expires}`, 'Preferred-Languages: en, it'];
  if (siteUrl) lines.push(`Canonical: ${new URL('.well-known/security.txt', siteUrl).href}`);
  return `${lines.join('\n')}\n`;
}

function main() {
  const config = JSON.parse(readFileSync('config/open-profiler.config.json', 'utf8'));
  const seo = JSON.parse(readFileSync('config/seo.config.json', 'utf8'));
  const text = buildSecurityTxt({ mail: config.contact?.mail, siteUrl: seo.url });

  if (!text) {
    console.log('security.txt: no contact.mail in the config, skipped.');
    return;
  }
  mkdirSync(`${DIST_DIR}/.well-known`, { recursive: true });
  writeFileSync(`${DIST_DIR}/.well-known/security.txt`, text);
  console.log('security.txt: written.');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
