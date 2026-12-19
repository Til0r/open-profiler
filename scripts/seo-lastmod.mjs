#!/usr/bin/env node
/**
 * Keeps the sitemap `lastmod` and the JSON-LD `dateModified` honest.
 *
 * The date is the last commit that touched page content (config, components, index.html), or today
 * when those files have uncommitted changes. The generated `github-stats.json` is ignored, so a
 * routine build does not claim the page changed. If git is unavailable the files stay as they are.
 */
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const CONTENT_PATHS = ['config', 'src/app', 'src/index.html', ':(exclude)config/github-stats.json', ':(exclude)config/github-contributions.json'];
const TARGETS = [
  {
    file: new URL('../src/sitemap.xml', import.meta.url),
    pattern: /(<lastmod>)[^<]*(<\/lastmod>)/g,
    replace: '$1{d}$2',
  },
  {
    file: new URL('../src/index.html', import.meta.url),
    pattern: /("dateModified": ")[^"]*(")/g,
    replace: '$1{d}$2',
  },
];

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

try {
  const dirty = git('status', '--porcelain', '--', ...CONTENT_PATHS) !== '';
  const date = dirty
    ? new Date().toISOString().slice(0, 10)
    : git('log', '-1', '--format=%cs', '--', ...CONTENT_PATHS);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`unexpected date "${date}"`);

  for (const { file, pattern, replace } of TARGETS) {
    const source = await readFile(file, 'utf8');
    const updated = source.replace(pattern, replace.replace('{d}', date));
    if (updated !== source) await writeFile(file, updated);
  }
  console.log(`seo-lastmod: ${date}`);
} catch (error) {
  console.warn(`seo-lastmod: skipped (${error.message})`);
}
