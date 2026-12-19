import { isPlatformBrowser, JsonPipe, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { openProfilerConfigs } from '@open-profiler/config/open-profiler.config';
import { githubContributionsData } from '@open-profiler/config/github-contributions.config';
import { githubStatsData } from '@open-profiler/config/github-stats.config';
import { LocaleConstant } from '@open-profiler/constants/locale.constant';
import { ISection, SectionConstant } from '@open-profiler/constants/section.constant';
import { UiStringsConstant } from '@open-profiler/constants/ui-strings.constant';
import { ImageErrorHandlerDirective } from '@open-profiler/directives/image-error-handler.directive';
import { PortfolioMotionDirective } from '@open-profiler/directives/portfolio-motion.directive';
import { BadgesComponent } from '@open-profiler/elements/badges/badges.component';
import { ContributionsComponent } from '@open-profiler/elements/contributions/contributions.component';
import { ContactComponent } from '@open-profiler/elements/contact/contact.component';
import { ExperienceComponent } from '@open-profiler/elements/experience/experience.component';
import { GithubStatsComponent } from '@open-profiler/elements/github-stats/github-stats.component';
import { NavComponent } from '@open-profiler/elements/nav/nav.component';
import { ProjectCardComponent } from '@open-profiler/elements/project-card/project-card.component';
import { SectionTitleComponent } from '@open-profiler/elements/section-title/section-title.component';
import { SocialsComponent } from '@open-profiler/elements/socials/socials.component';
import { BadgeModel } from '@open-profiler/models/badge.model';
import { ExperienceModel } from '@open-profiler/models/experience.model';
import { IGithubContribution } from '@open-profiler/models/github-contributions.model';
import { IGithubStats } from '@open-profiler/models/github-stats.model';
import { INavItem } from '@open-profiler/models/nav-item.model';
import { OpenProfilerModel } from '@open-profiler/models/open-profiler.model';
import { GithubStatsService } from '@open-profiler/services/github-stats.service';
import { SeoService } from '@open-profiler/services/seo.service';
import { ThemeService } from '@open-profiler/services/theme.service';
import { printConsoleEasterEgg } from '@open-profiler/utils/console-easter-egg.util';
import { selectContributions } from '@open-profiler/utils/github-contributions.util';
import { UI_LOCALE } from '@open-profiler/utils/ui-strings.util';

/** The portfolio itself: every section, built from the config. */
@Component({
  standalone: true,
  selector: 'open-profiler-page',
  templateUrl: './page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    NgOptimizedImage,
    ImageErrorHandlerDirective,
    PortfolioMotionDirective,
    BadgesComponent,
    ContactComponent,
    ContributionsComponent,
    ExperienceComponent,
    GithubStatsComponent,
    NavComponent,
    ProjectCardComponent,
    SectionTitleComponent,
    SocialsComponent,
  ],
})
export class PageComponent implements OnInit {
  private readonly githubStatsService = inject(GithubStatsService);
  private readonly theme = inject(ThemeService);
  private readonly seo = inject(SeoService);
  private readonly locale = inject(UI_LOCALE);

  /** The interface texts and the other language, which the language switch links to. */
  protected readonly ui = UiStringsConstant.ALL[this.locale];
  protected readonly otherLocale = LocaleConstant.other(this.locale);
  /** `false` while prerendering: `localStorage` and `matchMedia` exist only in the browser. */
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly sections = SectionConstant;

  protected readonly isDarkMode = this.theme.isDarkMode;
  readonly currentYear = new Date().getFullYear();
  readonly openProfilerConfig = signal<Partial<OpenProfilerModel>>(
    openProfilerConfigs[this.locale],
  );

  protected readonly portraitAlt = computed(() =>
    this.ui.portraitAlt(this.openProfilerConfig().banner?.name ?? ''),
  );

  /** Numbers the browser fetched after the page loaded; `null` until then, or when the fetch failed. */
  private readonly liveGithubStats = signal<IGithubStats | null>(null);

  /**
   * GitHub numbers, only when the config asks for them and they belong to the configured user. The
   * page starts from the numbers of the last build and swaps in fresh ones once they arrive.
   */
  protected readonly githubStats = computed<IGithubStats | null>(() => {
    const username = this.openProfilerConfig().github?.username;
    if (!username) return null;

    const live = this.liveGithubStats();
    if (live?.username === username) return live;
    return githubStatsData.username === username ? githubStatsData : null;
  });

  /**
   * Repositories the user contributed to, only when the config asks for them and they belong to the
   * configured user. `github.contributions` may be `false`, or options that trim the list.
   */
  protected readonly contributions = computed<IGithubContribution[]>(() => {
    const github = this.openProfilerConfig().github;
    if (!github || github.contributions === false) return [];
    if (githubContributionsData.username !== github.username) return [];

    const options = typeof github.contributions === 'object' ? github.contributions : {};
    return selectContributions(githubContributionsData, options);
  });

  /** Menu entries for the sections the config actually fills in. */
  protected readonly navItems = computed<INavItem[]>(() => {
    const config = this.openProfilerConfig();
    const sections: ReadonlyArray<[boolean, ISection]> = [
      [!!config.about, SectionConstant.ABOUT],
      [!!config.education?.length, SectionConstant.EDUCATION],
      [Object.keys(config.badges ?? {}).length > 0, SectionConstant.SKILLS],
      [!!config.experiences?.length, SectionConstant.EXPERIENCE],
      [!!config.projects?.length, SectionConstant.PROJECTS],
      [this.contributions().length > 0, SectionConstant.CONTRIBUTIONS],
      [!!this.githubStats(), SectionConstant.ACTIVITY],
      [!!config.contact, SectionConstant.CONTACT],
    ];

    return sections
      .filter(([visible]) => visible)
      .map(([, { id, icon }]) => ({ id, label: this.ui.sections[id], icon }));
  });

  /** The hero headline split around the phrase to highlight; `mark` is empty when nothing matches. */
  protected readonly headlineParts = computed(() => {
    const { headline, headlineHighlight } = this.openProfilerConfig().banner ?? {};
    if (!headline) return null;

    const highlight = headlineHighlight ?? '';
    const at = highlight ? headline.indexOf(highlight) : -1;
    if (at < 0) return { before: headline, mark: '', punctuation: '', after: '' };

    const suffix = headline.slice(at + highlight.length);
    const punctuation = suffix.match(/^[,.;:!?…]+/u)?.[0] ?? '';
    return {
      before: headline.slice(0, at),
      mark: highlight,
      punctuation,
      after: suffix.slice(punctuation.length),
    };
  });

  /** Every skill from every group as one flat list, in config order and without duplicates. */
  protected readonly skills = computed<BadgeModel[]>(() => [
    ...new Map(
      Object.values(this.openProfilerConfig().badges ?? {})
        .flat()
        .map((badge) => [badge.label, badge] as const),
    ).values(),
  ]);

  ngOnInit(): void {
    this.seo.apply(this.locale);
    this.refreshGithubStats();
    if (this.isBrowser) printConsoleEasterEgg(this.openProfilerConfig());

    this.openProfilerConfig.update((config) => ({
      ...config,
      experiences: this.mapExperienceByDateStart(config.experiences as ExperienceModel[]),
      education: this.mapExperienceByDateStart(config.education as ExperienceModel[]),
    }));
  }

  /** Asks for fresh numbers in the browser; the prerendered ones stay if anything goes wrong. */
  private refreshGithubStats(): void {
    const username = this.openProfilerConfig().github?.username;
    if (!this.isBrowser || !username) return;

    void this.githubStatsService
      .load(username)
      .then((stats) => stats && this.liveGithubStats.set(stats));
  }

  private readonly mapExperienceByDateStart = (experiences: ExperienceModel[]): ExperienceModel[] =>
    [...experiences].sort(
      (a, b) => new Date(b.date.start).getTime() - new Date(a.date.start).getTime(),
    );

  protected switchColorScheme(event: Event): void {
    this.theme.toggle(event.target as HTMLInputElement);
  }
}
