import { inject, InjectionToken } from '@angular/core';
import { ELocale, LocaleConstant } from '@open-profiler/constants/locale.constant';
import { IUiStrings, UiStringsConstant } from '@open-profiler/constants/ui-strings.constant';

/**
 * The language of the page being rendered. Each language route provides its own value, so every
 * component below it, and anything it injects, sees the same language. Outside a language route
 * (the "not found" page) it falls back to the default.
 */
export const UI_LOCALE = new InjectionToken<ELocale>('UI_LOCALE', {
  factory: () => LocaleConstant.DEFAULT,
});

/** The interface texts for the current page language. Call it where `inject` works. */
export function injectUiStrings(): IUiStrings {
  return UiStringsConstant.ALL[inject(UI_LOCALE)];
}
