import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collectScriptHashes, findHtmlFiles, withScriptSrc } from './csp-headers.mjs';

const hashOf = (body) => `'sha256-${createHash('sha256').update(body).digest('base64')}'`;

test('hashes inline scripts that run', () => {
  const html = '<script>var a = 1;</script><script type="module">import "x";</script>';
  assert.deepEqual([...collectScriptHashes(html)], [hashOf('var a = 1;'), hashOf('import "x";')]);
});

test('skips external scripts, empty scripts and JSON data blocks', () => {
  const html = [
    '<script src="main.js" type="module"></script>',
    '<script></script>',
    '<script type="application/ld+json">{"@type":"Person"}</script>',
    '<script id="ng-state" type="application/json">{}</script>',
  ].join('');
  assert.equal(collectScriptHashes(html).size, 0);
});

test('counts identical scripts once', () => {
  assert.equal(collectScriptHashes('<script>x()</script><script>x()</script>').size, 1);
});

test('puts script-src in front of the existing policy', () => {
  const headers = "/*\n  Content-Security-Policy: object-src 'none'; base-uri 'self'\n";
  const result = withScriptSrc(headers, new Set(["'sha256-abc'"]));
  assert.match(
    result,
    /Content-Security-Policy: script-src 'self' 'sha256-abc'; object-src 'none'; base-uri 'self'/,
  );
});

test('ignores a comment that mentions the policy', () => {
  const headers =
    "# Content-Security-Policy below is the base\n/*\n  Content-Security-Policy: object-src 'none'\n";
  const result = withScriptSrc(headers, new Set());
  assert.ok(result.startsWith('# Content-Security-Policy below is the base'));
  assert.match(result, /Content-Security-Policy: script-src 'self'; object-src/);
});

test('fails loudly when the policy line is missing', () => {
  assert.throws(
    () => withScriptSrc('/*\n  X-Frame-Options: DENY\n', new Set()),
    /No Content-Security-Policy/,
  );
});

test('finds HTML pages in every folder and ignores other files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'csp-'));
  mkdirSync(join(dir, 'it'));
  mkdirSync(join(dir, 'assets'));
  for (const file of ['index.html', '404.html', 'it/index.html', 'assets/logo.svg', 'main.js']) {
    writeFileSync(join(dir, file), '');
  }

  assert.deepEqual(findHtmlFiles(dir).sort(), ['404.html', 'index.html', 'it/index.html']);
});
