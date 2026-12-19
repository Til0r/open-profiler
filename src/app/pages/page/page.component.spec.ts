import { TestBed } from '@angular/core/testing';
import { githubStatsData } from '@open-profiler/config/github-stats.config';
import { openProfilerConfig } from '@open-profiler/config/open-profiler.config';
import { EConsoleCommand } from '@open-profiler/constants/console-easter-egg.constant';
import { ELocale } from '@open-profiler/constants/locale.constant';
import { IGithubStats } from '@open-profiler/models/github-stats.model';
import { GithubStatsService } from '@open-profiler/services/github-stats.service';
import { UI_LOCALE } from '@open-profiler/utils/ui-strings.util';
import { PageComponent } from './page.component';

describe('PageComponent', () => {
  const NUMBER_FORMAT = new Intl.NumberFormat('en-US');

  /** The first headline figure of the GitHub section: the contributions of the last year. */
  const shownContributions = (root: HTMLElement): string | undefined =>
    root.querySelector('open-profiler-github-stats dd')?.textContent?.trim();

  const setup = async (load: () => Promise<IGithubStats | null>) => {
    await TestBed.configureTestingModule({
      imports: [PageComponent],
      providers: [{ provide: GithubStatsService, useValue: { load } }],
    }).compileComponents();

    const fixture = TestBed.createComponent(PageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  beforeEach(() => {
    spyOn(console, 'log');
  });

  // The page writes to the shared document and to `globalThis`; leave both as they were found.
  afterEach(() => {
    document.head
      .querySelectorAll(
        'link[data-seo], meta[property="og:locale:alternate"], meta[property="twitter:url"]',
      )
      .forEach((node) => node.remove());
    document.documentElement.removeAttribute('lang');
    for (const command of Object.values(EConsoleCommand)) {
      delete (globalThis as unknown as Record<string, unknown>)[command];
    }
  });

  it('should create the app', async () => {
    await TestBed.configureTestingModule({ imports: [PageComponent] }).compileComponents();
    expect(TestBed.createComponent(PageComponent).componentInstance).toBeTruthy();
  });

  it('should render the banner name from the config', async () => {
    const root = await setup(() => Promise.resolve(null));
    expect(root.querySelector('h1')?.textContent).toContain(openProfilerConfig.banner?.name);
  });

  it('replaces the numbers of the build with the fresh ones', async () => {
    const fresh: IGithubStats = { ...githubStatsData, contributions: 123456 };
    const root = await setup(() => Promise.resolve(fresh));

    expect(shownContributions(root)).toBe(NUMBER_FORMAT.format(123456));
  });

  it('keeps the numbers of the build when the fresh ones fail to load', async () => {
    const root = await setup(() => Promise.resolve(null));

    expect(shownContributions(root)).toBe(NUMBER_FORMAT.format(githubStatsData.contributions));
  });

  it('ignores fresh numbers that belong to another user', async () => {
    const stranger: IGithubStats = {
      ...githubStatsData,
      username: 'someone-else',
      contributions: 7,
    };
    const root = await setup(() => Promise.resolve(stranger));

    expect(shownContributions(root)).toBe(NUMBER_FORMAT.format(githubStatsData.contributions));
  });

  it('renders the Italian page when the route says so', async () => {
    await TestBed.configureTestingModule({
      imports: [PageComponent],
      providers: [
        { provide: UI_LOCALE, useValue: ELocale.It },
        { provide: GithubStatsService, useValue: { load: () => Promise.resolve(null) } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PageComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('#about h2')?.textContent).toContain('Chi sono');
    expect(root.querySelector('a[href="#main"]')?.textContent).toContain('Vai al contenuto');
    expect(root.querySelector('nav a[hreflang="en"]')?.getAttribute('href')).toBe('/');
  });

  it('links the English page to the Italian one', async () => {
    const root = await setup(() => Promise.resolve(null));

    expect(root.querySelector('nav a[hreflang="it"]')?.getAttribute('href')).toBe('/it/');
  });

  it('shows the motto as a quotation of its own, and keeps it out of the bio', async () => {
    const root = await setup(() => Promise.resolve(null));
    const motto = openProfilerConfig.motto ?? '';

    expect(motto).not.toBe('');
    expect(root.querySelector('#about figure blockquote')?.textContent).toContain(motto);
    expect(root.querySelector('#about figcaption')?.textContent).toContain('My motto');
    expect(root.querySelector('#about p')?.textContent).not.toContain(motto);
  });
});
