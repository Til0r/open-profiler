import { ELocale } from './locale.constant';
import { IUiStrings, UiStringsConstant } from './ui-strings.constant';

/** Every path to a string or function in the dictionary, such as `sections.about`. */
const paths = (value: unknown, prefix = ''): string[] => {
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([k, v]) => paths(v, prefix ? `${prefix}.${k}` : k));
  }
  return [prefix];
};

describe('UiStringsConstant', () => {
  const english: IUiStrings = UiStringsConstant.ALL[ELocale.En];
  const italian: IUiStrings = UiStringsConstant.ALL[ELocale.It];

  it('has the same entries in every language', () => {
    expect(paths(italian)).toEqual(paths(english));
  });

  it('does not leave an empty text', () => {
    for (const strings of [english, italian]) {
      for (const section of Object.values(strings.sections))
        expect(section.length).toBeGreaterThan(0);
      expect(strings.skipToContent).not.toBe('');
      expect(strings.opensInNewTab).not.toBe('');
    }
  });

  it('agrees singular and plural in English', () => {
    expect(english.contributions.mergedPullRequests('1', 1)).toBe('1 merged pull request');
    expect(english.contributions.mergedPullRequests('3', 3)).toBe('3 merged pull requests');
    expect(english.githubStats.contributionsOn('1', 1, 'Dec 1, 2026')).toBe(
      '1 contribution on Dec 1, 2026',
    );
  });

  it('agrees singular and plural in Italian', () => {
    expect(italian.contributions.mergedPullRequests('1', 1)).toBe('1 pull request integrata');
    expect(italian.contributions.mergedPullRequests('3', 3)).toBe('3 pull request integrate');
    expect(italian.contributions.stars('1', 1)).toBe('1 stella');
    expect(italian.contributions.stars('9', 9)).toBe('9 stelle');
    expect(italian.githubStats.contributionsOn('1', 1, '1 dic 2026')).toBe(
      '1 contributo il 1 dic 2026',
    );
  });
});
