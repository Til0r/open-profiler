import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { ThemeConstant } from '@open-profiler/constants/theme.constant';
import { OpenProfilerModel } from '@open-profiler/models/open-profiler.model';

/**
 * The light/dark theme and the colors from the config. It lives outside the page component because
 * every route needs it: the page, the "not found" page and anything added later.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  /** `false` while prerendering: `localStorage` and `matchMedia` exist only in the browser. */
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private transition?: ViewTransition;

  readonly isDarkMode = signal(false);

  /** Restores the stored theme and applies the colors and motion setting from the config. */
  init(config: Partial<OpenProfilerModel>): void {
    this.initColorScheme();

    if (config.animations === false) {
      this.document.documentElement.classList.add(ThemeConstant.NO_MOTION);
    }

    this.setCssVariable('--primary', config.color?.primary || '#1ca955');
    this.setCssVariable('--light', config.color?.light?.background || '#ffffff');
    this.setCssVariable('--dark', config.color?.dark?.background || '#0a0a0b');
  }

  /**
   * Switches theme when the visitor flips the toggle. Where the browser supports view transitions
   * the new theme spreads out as a circle from the toggle; otherwise, or with reduced motion, it
   * just changes.
   */
  toggle(toggle: HTMLInputElement): void {
    const newTheme = toggle.checked ? ThemeConstant.DARK : ThemeConstant.LIGHT;
    const root = this.document.documentElement;
    const view = this.document.defaultView;
    const bounds = toggle.parentElement?.getBoundingClientRect();

    localStorage.setItem(ThemeConstant.THEME, newTheme);
    this.transition?.skipTransition();
    this.transition = undefined;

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
      if (this.transition === transition) this.applyTheme(newTheme);
    });
    this.transition = transition;

    // Skipped transitions reject ready but still run their update callback.
    void transition.ready.catch(() => {});
    void transition.finished.finally(() => {
      if (this.transition && this.transition !== transition) return;

      this.transition = undefined;
      root.classList.remove('theme-reveal');
      root.style.removeProperty('--theme-reveal-origin');
      root.style.removeProperty('--theme-reveal-radius');
    });
  }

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

  private applyTheme(theme: string): void {
    const dark = theme === ThemeConstant.DARK;
    this.isDarkMode.set(dark);
    this.document.documentElement.classList.toggle(ThemeConstant.DARK, dark);
  }

  private setCssVariable(variableName: string, value: string): void {
    this.document.documentElement.style.setProperty(variableName, value);
  }
}
