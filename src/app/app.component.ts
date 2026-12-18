import { DOCUMENT, isPlatformBrowser, JsonPipe, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { openProfilerConfig } from '@open-profiler/config/open-profiler.config';
import { githubStatsData } from '@open-profiler/config/github-stats.config';
import { ISection, SectionConstant } from '@open-profiler/constants/section.constant';
import { ThemeConstant } from '@open-profiler/constants/theme.constant';
import { ImageErrorHandlerDirective } from '@open-profiler/directives/image-error-handler.directive';
import { PortfolioMotionDirective } from '@open-profiler/directives/portfolio-motion.directive';
import { BadgesComponent } from '@open-profiler/elements/badges/badges.component';
import { ContactComponent } from '@open-profiler/elements/contact/contact.component';
import { ExperienceComponent } from '@open-profiler/elements/experience/experience.component';
import { GithubStatsComponent } from '@open-profiler/elements/github-stats/github-stats.component';
import { NavComponent } from '@open-profiler/elements/nav/nav.component';
import { ProjectCardComponent } from '@open-profiler/elements/project-card/project-card.component';
import { SectionTitleComponent } from '@open-profiler/elements/section-title/section-title.component';
import { SocialsComponent } from '@open-profiler/elements/socials/socials.component';
import { BadgeModel } from '@open-profiler/models/badge.model';
import { ExperienceModel } from '@open-profiler/models/experience.model';
import { IGithubStats } from '@open-profiler/models/github-stats.model';
import { INavItem } from '@open-profiler/models/nav-item.model';
import { OpenProfilerModel } from '@open-profiler/models/open-profiler.model';

@Component({
  standalone: true,
  selector: 'open-profiler-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    NgOptimizedImage,
    ImageErrorHandlerDirective,
    PortfolioMotionDirective,
    BadgesComponent,
    ContactComponent,
    ExperienceComponent,
    GithubStatsComponent,
    NavComponent,
    ProjectCardComponent,
    SectionTitleComponent,
    SocialsComponent,
  ],
})
export class AppComponent implements OnInit {
  private readonly document = inject(DOCUMENT);
  /** `false` while prerendering: `localStorage` and `matchMedia` exist only in the browser. */
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly sections = SectionConstant;

  private themeTransition?: ViewTransition;

  readonly isDarkMode = signal(false);
  readonly currentYear = new Date().getFullYear();
  readonly openProfilerConfig = signal<Partial<OpenProfilerModel>>(openProfilerConfig);

  /** GitHub numbers, only when the config asks for them and they belong to the configured user. */
  protected readonly githubStats = computed<IGithubStats | null>(() => {
    const username = this.openProfilerConfig().github?.username;
    return username && githubStatsData.username === username ? githubStatsData : null;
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
      [!!this.githubStats(), SectionConstant.ACTIVITY],
      [!!config.contact, SectionConstant.CONTACT],
    ];

    return sections
      .filter(([visible]) => visible)
      .map(([, { id, label, icon }]) => ({ id, label, icon }));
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
    this.initColorScheme();

    if (openProfilerConfig.animations === false) {
      this.document.documentElement.classList.add(ThemeConstant.NO_MOTION);
    }

    this.openProfilerConfig.update((config) => ({
      ...config,
      experiences: this.mapExperienceByDateStart(config.experiences as ExperienceModel[]),
      education: this.mapExperienceByDateStart(config.education as ExperienceModel[]),
    }));

    const primary = openProfilerConfig.color?.primary || '#1ca955';

    this.setCssVariable('--primary', primary);

    const light = this.openProfilerConfig().color?.light;
    this.setCssVariable('--light', light?.background || '#ffffff');

    const dark = this.openProfilerConfig().color?.dark;
    this.setCssVariable('--dark', dark?.background || '#0a0a0b');
  }

  private readonly mapExperienceByDateStart = (experiences: ExperienceModel[]): ExperienceModel[] =>
    [...experiences].sort(
      (a, b) => new Date(b.date.start).getTime() - new Date(a.date.start).getTime(),
    );

  /**
   * Restores the stored theme; the page opens in light mode until the visitor picks dark. Skipped
   * during prerender, where the page renders in light mode and the inline script in `index.html`
   * applies the stored dark class before first paint.
   */
  private initColorScheme(): void {
    if (!this.isBrowser) return;

    const stored = localStorage.getItem(ThemeConstant.THEME);
    const theme = stored || ThemeConstant.LIGHT;

    if (!stored) localStorage.setItem(ThemeConstant.THEME, theme);

    this.applyTheme(theme);
  }

  protected switchColorScheme(event: Event): void {
    const toggle = event.target as HTMLInputElement;
    const newTheme = toggle.checked ? ThemeConstant.DARK : ThemeConstant.LIGHT;
    const root = this.document.documentElement;
    const view = this.document.defaultView;
    const bounds = toggle.parentElement?.getBoundingClientRect();

    localStorage.setItem(ThemeConstant.THEME, newTheme);
    this.themeTransition?.skipTransition();
    this.themeTransition = undefined;

    if (
      !view ||
      !bounds ||
      !this.document.startViewTransition ||
      root.classList.contains(ThemeConstant.NO_MOTION) ||
      view.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      this.applyTheme(newTheme);
      return;
    }

    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(Math.max(x, view.innerWidth - x), Math.max(y, view.innerHeight - y));

    this.setCssVariable('--theme-reveal-origin', `${x}px ${y}px`);
    this.setCssVariable('--theme-reveal-radius', `${Math.ceil(radius)}px`);
    root.classList.add('theme-reveal');

    const transition = this.document.startViewTransition(() => {
      if (this.themeTransition === transition) this.applyTheme(newTheme);
    });
    this.themeTransition = transition;

    // Skipped transitions reject ready but still run their update callback.
    void transition.ready.catch(() => {});
    void transition.finished.finally(() => {
      if (this.themeTransition && this.themeTransition !== transition) return;

      this.themeTransition = undefined;
      root.classList.remove('theme-reveal');
      root.style.removeProperty('--theme-reveal-origin');
      root.style.removeProperty('--theme-reveal-radius');
    });
  }

  private applyTheme(theme: string): void {
    const dark = theme === ThemeConstant.DARK;
    this.isDarkMode.set(dark);
    this.document.documentElement.classList.toggle(ThemeConstant.DARK, dark);
  }

  private setCssVariable(variableName: string, value: string): void {
    this.document.documentElement.style.setProperty(variableName, value);
  }
}
