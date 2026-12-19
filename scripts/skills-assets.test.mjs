import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

/** Icons without a logo on purpose: the badge shows its label only (`IconConstant.UNAVAILABLE`). */
const WITHOUT_LOGO = new Set(['aem']);

/** The file name the page asks for, as `skillIconPath` builds it: `web3.js` becomes `web3dotjs`. */
const fileFor = (icon) => `src/assets/skills/${icon.toLowerCase().replace('.', 'dot')}.svg`;

for (const file of ['config/open-profiler.config.json', 'config/open-profiler.config.it.json']) {
  test(`every skill in ${file} has its logo in src/assets/skills`, () => {
    const config = JSON.parse(readFileSync(file, 'utf8'));
    const missing = Object.values(config.badges)
      .flat()
      .map((badge) => badge.icon)
      .filter((icon) => icon && !WITHOUT_LOGO.has(icon) && !existsSync(fileFor(icon)));

    assert.deepEqual(missing, []);
  });
}

test('the logos are SVG files, not saved error pages', () => {
  const config = JSON.parse(readFileSync('config/open-profiler.config.json', 'utf8'));
  for (const badge of Object.values(config.badges).flat()) {
    if (!badge.icon || WITHOUT_LOGO.has(badge.icon)) continue;
    assert.match(readFileSync(fileFor(badge.icon), 'utf8').trimStart(), /^<svg\b/, badge.icon);
  }
});
