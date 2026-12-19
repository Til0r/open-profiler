import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSecurityTxt } from './security-txt.mjs';

const now = new Date('2026-12-19T10:00:00Z');

test('writes the contact, an expiry a year out and the canonical address', () => {
  const text = buildSecurityTxt({ mail: 'a@example.com', siteUrl: 'https://example.com/', now });

  assert.match(text, /^Contact: mailto:a@example\.com$/m);
  assert.match(text, /^Expires: 2027-12-19T10:00:00\.000Z$/m);
  assert.match(text, /^Canonical: https:\/\/example\.com\/\.well-known\/security\.txt$/m);
});

test('stays under the one-year limit of RFC 9116', () => {
  const text = buildSecurityTxt({ mail: 'a@example.com', now });
  const expires = new Date(text.match(/^Expires: (.+)$/m)[1]);

  assert.ok(expires.getTime() - now.getTime() <= 366 * 24 * 60 * 60 * 1000);
});

test('leaves out the canonical line without a site url', () => {
  assert.doesNotMatch(buildSecurityTxt({ mail: 'a@example.com', now }), /Canonical/);
});

test('writes nothing without a contact address', () => {
  assert.equal(buildSecurityTxt({ mail: '', now }), null);
});
