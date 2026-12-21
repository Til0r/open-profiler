#!/usr/bin/env node
/**
 * Keeps the sitemap `lastmod` and the JSON-LD `dateModified` honest.
 *
 * The timestamp comes from the last commit that touched page content (config, components,
 * index.html), or from the current time when those files have uncommitted changes.
 * The generated `github-stats.json` is ignored, so a
 * routine build does not claim the page changed. If git is unavailable the files stay as they are.
 */
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const CONTENT_PATHS = ['config', 'src/app', 'src/index.html', ':(exclude)config/github-stats.json', ':(exclude)config/github-contributions.json'];
const TARGETS = [
  {
    file: new URL('../src/sitemap.xml', import.meta.url),
    pattern: /(<lastmod>)[^<]*(<\/lastmod>)/g,
    value: (timestamp) => timestamp.slice(0, 10),
  },
  {
    file: new URL('../src/index.html', import.meta.url),
    pattern: /("dateModified": ")[^"]*(")/g,
    value: (timestamp) => timestamp,
  },
];

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

try {
  const dirty = git('status', '--porcelain', '--', ...CONTENT_PATHS) !== '';
  const timestamp = dirty
    ? new Date().toISOString()
    : git('log', '-1', '--format=%cI', '--', ...CONTENT_PATHS);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp) ||
      !Number.isFinite(Date.parse(timestamp))) {
    throw new Error(`unexpected timestamp "${timestamp}"`);
  }

  for (const { file, pattern, value } of TARGETS) {
    const source = await readFile(file, 'utf8');
    const updated = source.replace(pattern, (_, prefix, suffix) => prefix + value(timestamp) + suffix);
    if (updated !== source) await writeFile(file, updated);
  }
  console.log(`seo-lastmod: ${timestamp}`);
} catch (error) {
  console.warn(`seo-lastmod: skipped (${error.message})`);
}
