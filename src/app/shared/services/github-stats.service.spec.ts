import { TestBed } from '@angular/core/testing';
import { GithubStatsConstant } from '@open-profiler/constants/github-stats.constant';
import { GithubStatsService } from './github-stats.service';

describe('GithubStatsService', () => {
  const USER = 'ada';
  const CACHE_KEY = GithubStatsConstant.CACHE_KEY_PREFIX + USER;

  const answers: Record<string, unknown> = {
    [GithubStatsConstant.userUrl(USER)]: {
      created_at: '2016-05-01T00:00:00Z',
      public_repos: 3,
      followers: 9,
    },
    [GithubStatsConstant.reposUrl(USER)]: [{ fork: false, language: 'Rust', stargazers_count: 5 }],
    [GithubStatsConstant.calendarUrl(USER)]: {
      total: { lastYear: 42 },
      contributions: [{ date: '2026-12-20', count: 1, level: 1 }],
    },
  };

  let service: GithubStatsService;
  let fetchSpy: jasmine.Spy;

  const respond = (map: Record<string, unknown>) =>
    fetchSpy.and.callFake((url: string) =>
      Promise.resolve(
        url in map
          ? new Response(JSON.stringify(map[url]), { status: 200 })
          : new Response('', { status: 500 }),
      ),
    );

  beforeEach(() => {
    localStorage.removeItem(CACHE_KEY);
    service = TestBed.inject(GithubStatsService);
    fetchSpy = spyOn(globalThis, 'fetch');
  });

  afterEach(() => localStorage.removeItem(CACHE_KEY));

  it('builds fresh numbers from the three answers and saves them', async () => {
    respond(answers);
    const stats = await service.load(USER);

    expect(stats?.contributions).toBe(42);
    expect(stats?.stars).toBe(5);
    expect(localStorage.getItem(CACHE_KEY)).not.toBeNull();
  });

  it('reuses the saved answer instead of asking again', async () => {
    respond(answers);
    await service.load(USER);
    fetchSpy.calls.reset();

    const stats = await service.load(USER);

    expect(stats?.contributions).toBe(42);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('resolves to null when GitHub answers with an error', async () => {
    respond({});
    expect(await service.load(USER)).toBeNull();
  });

  it('resolves to null when the network fails', async () => {
    fetchSpy.and.returnValue(Promise.reject(new TypeError('offline')));
    expect(await service.load(USER)).toBeNull();
  });

  it('resolves to null when the answer has an unexpected shape', async () => {
    respond({ ...answers, [GithubStatsConstant.calendarUrl(USER)]: { total: {} } });
    expect(await service.load(USER)).toBeNull();
  });
});
