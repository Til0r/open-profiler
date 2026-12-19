import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { publishNotFoundPage } from './not-found-page.mjs';

const site = () => mkdtempSync(join(tmpdir(), 'nf-'));

test('moves the rendered page to 404.html and removes the folder', () => {
  const dist = site();
  mkdirSync(join(dist, '404'));
  writeFileSync(join(dist, '404', 'index.html'), '<h1>missing</h1>');

  assert.equal(publishNotFoundPage(dist), true);
  assert.equal(readFileSync(join(dist, '404.html'), 'utf8'), '<h1>missing</h1>');
  assert.equal(existsSync(join(dist, '404')), false);
});

test('reports a build without the page', () => {
  assert.equal(publishNotFoundPage(site()), false);
});
