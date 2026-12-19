import { buildGithubStats, toLanguages, toWeeks } from './github-stats.util';

describe('github stats util', () => {
  it('groups days into Sunday-first weeks and pads both ends', () => {
    // 2026-12-16 is a Wednesday, so three empty cells open the first week.
    const days = ['16', '17', '18', '19', '20', '21'].map((d) => ({
      date: `2026-12-${d}`,
      count: 1,
      level: 1,
    }));
    const weeks = toWeeks(days);

    expect(weeks.length).toBe(2);
    expect(weeks[0].slice(0, 3)).toEqual([null, null, null]);
    expect(weeks[0].every((cell, i) => (i < 3 ? cell === null : cell !== null))).toBeTrue();
    expect(weeks[1].length).toBe(7);
    expect(weeks[1].slice(-5).every((cell) => cell === null)).toBeTrue();
  });

  it('returns no weeks for an empty calendar', () => {
    expect(toWeeks([])).toEqual([]);
  });

  it('ranks the languages of own repositories and ignores forks', () => {
    const languages = toLanguages([
      { fork: false, language: 'TypeScript', stargazers_count: 0 },
      { fork: false, language: 'TypeScript', stargazers_count: 0 },
      { fork: false, language: 'Python', stargazers_count: 0 },
      { fork: true, language: 'Go', stargazers_count: 0 },
      { fork: false, language: null, stargazers_count: 0 },
    ]);

    expect(languages).toEqual([
      { name: 'TypeScript', share: 67 },
      { name: 'Python', share: 33 },
    ]);
  });

  it('builds the numbers the page draws', () => {
    const stats = buildGithubStats(
      'ada',
      { created_at: '2016-05-01T00:00:00Z', public_repos: 3, followers: 9 },
      [
        { fork: false, language: 'Rust', stargazers_count: 4 },
        { fork: false, language: 'Rust', stargazers_count: 6 },
      ],
      { total: { lastYear: 120 }, contributions: [{ date: '2026-12-20', count: 2, level: 2 }] },
      new Date('2026-12-21T10:00:00Z'),
    );

    expect(stats.since).toBe(2016);
    expect(stats.updatedAt).toBe('2026-12-21');
    expect(stats.stars).toBe(10);
    expect(stats.contributions).toBe(120);
    expect(stats.repos).toBe(3);
    expect(stats.followers).toBe(9);
  });
});
