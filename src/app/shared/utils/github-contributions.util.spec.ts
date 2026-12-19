import { IGithubContributions } from '@open-profiler/models/github-contributions.model';
import {
  buildGithubContributions,
  cleanDescription,
  IGithubPullRequest,
  IGithubRepoInfo,
  isHidden,
  parseHiddenList,
  repoFromApiUrl,
  selectContributions,
} from './github-contributions.util';

const api = (repo: string) => `https://api.github.com/repos/${repo}`;
const pr = (repo: string, closed: string): IGithubPullRequest => ({
  repository_url: api(repo),
  closed_at: `${closed}T10:00:00Z`,
});
const info = (name: string, stars: number): IGithubRepoInfo => ({
  full_name: name,
  html_url: `https://github.com/${name}`,
  description: `About ${name}`,
  stargazers_count: stars,
  language: 'TypeScript',
});

describe('github contributions util', () => {
  it('reads the repository from an API url', () => {
    expect(repoFromApiUrl(api('angular/angular'))).toBe('angular/angular');
    expect(repoFromApiUrl('https://example.com/x')).toBeNull();
  });

  it('groups merged pull requests by repository and counts them', () => {
    const result = buildGithubContributions(
      'ada',
      [pr('a/one', '2026-01-02'), pr('a/one', '2026-03-04'), pr('b/two', '2026-02-01')],
      [info('a/one', 5), info('b/two', 50)],
      new Date('2026-12-19T09:00:00Z'),
    );

    expect(result.updatedAt).toBe('2026-12-19');
    expect(result.repos.map((r) => [r.repo, r.mergedPrs])).toEqual([
      ['a/one', 2],
      ['b/two', 1],
    ]);
    expect(result.repos[0].lastMergedAt).toBe('2026-03-04');
  });

  it('ranks by merged pull requests first, then by stars', () => {
    const result = buildGithubContributions(
      'ada',
      [pr('a/small', '2026-01-01'), pr('b/big', '2026-01-01')],
      [info('a/small', 1), info('b/big', 900)],
    );

    expect(result.repos.map((r) => r.repo)).toEqual(['b/big', 'a/small']);
  });

  it('keeps a repository whose details could not be fetched', () => {
    const [entry] = buildGithubContributions('ada', [pr('gone/repo', '2026-01-01')], []).repos;

    expect(entry.repo).toBe('gone/repo');
    expect(entry.url).toBe('https://github.com/gone/repo');
    expect(entry.description).toBeNull();
    expect(entry.stars).toBe(0);
  });

  it('attaches the saved picture of the owner to each repository', () => {
    const { repos } = buildGithubContributions(
      'ada',
      [pr('a/one', '2026-01-01'), pr('b/two', '2026-01-01')],
      [info('a/one', 1), info('b/two', 1)],
      new Date('2026-12-19T09:00:00Z'),
      { 'a/one': './assets/contributions/a.png' },
    );

    expect(repos.find((r) => r.repo === 'a/one')?.avatar).toBe('./assets/contributions/a.png');
    expect(repos.find((r) => r.repo === 'b/two')?.avatar).toBeNull();
  });

  it('links to the merged pull requests of that user', () => {
    const [entry] = buildGithubContributions(
      'ada',
      [pr('a/one', '2026-01-01')],
      [info('a/one', 1)],
    ).repos;

    expect(entry.prsUrl).toBe(
      'https://github.com/a/one/pulls?q=is%3Apr%20is%3Amerged%20author%3Aada',
    );
  });

  describe('selectContributions', () => {
    const data: IGithubContributions = {
      username: 'ada',
      updatedAt: '2026-12-19',
      repos: ['a/one', 'a/two', 'b/three', 'c/four'].map((repo) => ({
        repo,
        url: '',
        avatar: null,
        description: null,
        stars: 0,
        language: null,
        mergedPrs: 1,
        prsUrl: '',
        lastMergedAt: '',
      })),
    };

    it('shows up to six by default and honours a limit', () => {
      expect(selectContributions(data).length).toBe(4);
      expect(selectContributions(data, { limit: 2 }).length).toBe(2);
      expect(selectContributions(data, { limit: 0 })).toEqual([]);
    });
  });

  describe('hidden list', () => {
    const list = parseHiddenList(`
      # comment line
      Acme/Secret   # trailing comment

      some-org
    `);

    it('ignores comments and blank lines and lowercases the entries', () => {
      expect(list).toEqual(['acme/secret', 'some-org']);
    });

    it('hides a repository by name or a whole owner, ignoring case', () => {
      expect(isHidden('ACME/secret', list)).toBeTrue();
      expect(isHidden('some-org/anything', list)).toBeTrue();
      expect(isHidden('acme/other', list)).toBeFalse();
      expect(isHidden('someone-else/repo', list)).toBeFalse();
    });

    it('hides nothing for an empty list', () => {
      expect(isHidden('a/b', parseHiddenList('# nothing yet\n'))).toBeFalse();
    });
  });

  describe('cleanDescription', () => {
    it('turns a "name: tagline" colon into a sentence break', () => {
      expect(cleanDescription('Mac menu bar meeting recorder: records calls without bots.')).toBe(
        'Mac menu bar meeting recorder. Records calls without bots.',
      );
    });

    it('removes emoji and shortcodes, and the space they leave', () => {
      expect(cleanDescription('Deliver web apps with confidence 🚀')).toBe(
        'Deliver web apps with confidence.',
      );
      expect(cleanDescription('😎 A curated list of badges  for your project')).toBe(
        'A curated list of badges for your project.',
      );
      expect(cleanDescription(':rocket: Fast and small')).toBe('Fast and small.');
    });

    it('turns semicolons and pipes into sentence breaks and drops Markdown marks', () => {
      expect(cleanDescription('Fast | tiny; **simple**')).toBe('Fast. Tiny. Simple.');
      expect(cleanDescription('See [the docs](https://example.com) now')).toBe('See the docs now.');
    });

    it('leaves colons inside times and addresses alone', () => {
      expect(cleanDescription('Runs at 10:30 from https://example.com/x')).toBe(
        'Runs at 10:30 from https://example.com/x.',
      );
    });

    it('does not change a clean sentence, and cleaning twice gives the same result', () => {
      const clean = 'Debloat any Android or Google TV over Wi-Fi.';
      expect(cleanDescription(clean)).toBe(clean);
      expect(cleanDescription(cleanDescription('Name: tagline 🚀'))).toBe('Name. Tagline.');
    });

    it('returns null when nothing is left', () => {
      expect(cleanDescription(null)).toBeNull();
      expect(cleanDescription('')).toBeNull();
      expect(cleanDescription('🚀 :tada:')).toBeNull();
    });
  });
});
