import { ELocale } from '@open-profiler/constants/locale.constant';
import { openProfilerConfigs } from './open-profiler.config';

/** Fields that are translated; every other field must be identical in all languages. */
const TEXT_KEYS: ReadonlySet<string> = new Set([
  'about',
  'motto',
  'role',
  'city',
  'headline',
  'headlineHighlight',
  'description',
  'title',
  'company',
]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Lists where two configs differ in structure, or in a field that should not be translated. */
const differences = (a: unknown, b: unknown, path: string, key = ''): string[] => {
  if (isRecord(a) && isRecord(b)) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...keys].flatMap((k) => differences(a[k], b[k], `${path}.${k}`, k));
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return [`${path}: ${a.length} items vs ${b.length}`];
    return a.flatMap((item, i) => differences(item, b[i], `${path}[${i}]`, key));
  }
  if (typeof a !== typeof b) return [`${path}: different types`];
  if (TEXT_KEYS.has(key)) return [];
  return a === b ? [] : [`${path}: "${String(a)}" vs "${String(b)}"`];
};

const links = (html: string): string[] => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);

describe('open-profiler configs', () => {
  const english = openProfilerConfigs[ELocale.En];
  const italian = openProfilerConfigs[ELocale.It];

  it('have the same structure, and only the texts differ', () => {
    expect(differences(english, italian, 'config')).toEqual([]);
  });

  it('translate the texts that visitors read first', () => {
    expect(italian.about).not.toBe(english.about);
    expect(italian.banner?.headline).not.toBe(english.banner?.headline);
    expect(italian.contact?.description).not.toBe(english.contact?.description);
    for (const [i, project] of (italian.projects ?? []).entries()) {
      expect(project.description).not.toBe(english.projects?.[i]?.description ?? '');
    }
  });

  it('highlight a phrase that is in the headline, in every language', () => {
    for (const config of [english, italian]) {
      expect(config.banner?.headline ?? '').toContain(config.banner?.headlineHighlight ?? '\u0000');
    }
  });

  it('keep the same links in the bio', () => {
    expect(links(italian.about ?? '')).toEqual(links(english.about ?? ''));
  });
});
