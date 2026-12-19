import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { isForced, isFresh } from './fresh.mjs';

const file = (data) => {
  const path = join(mkdtempSync(join(tmpdir(), 'fresh-')), 'data.json');
  writeFileSync(path, JSON.stringify(data));
  return path;
};

test('a file written today for the same user is fresh', async () => {
  const path = file({ username: 'ada', updatedAt: '2026-12-19' });
  assert.equal(await isFresh(path, 'ada', '2026-12-19'), true);
});

test('an older file, or one for another user, is not', async () => {
  const path = file({ username: 'ada', updatedAt: '2026-12-18' });
  assert.equal(await isFresh(path, 'ada', '2026-12-19'), false);
  assert.equal(
    await isFresh(file({ username: 'bob', updatedAt: '2026-12-19' }), 'ada', '2026-12-19'),
    false,
  );
});

test('a missing or broken file is not fresh', async () => {
  assert.equal(await isFresh('/nonexistent/file.json', 'ada'), false);
  const path = join(mkdtempSync(join(tmpdir(), 'fresh-')), 'bad.json');
  writeFileSync(path, '{ nope');
  assert.equal(await isFresh(path, 'ada'), false);
});

test('--force and FORCE_REFRESH=1 override the check', () => {
  assert.equal(isForced(['node', 'x', '--force'], {}), true);
  assert.equal(isForced(['node', 'x'], { FORCE_REFRESH: '1' }), true);
  assert.equal(isForced(['node', 'x'], {}), false);
});
