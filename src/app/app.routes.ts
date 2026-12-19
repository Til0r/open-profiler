import { registerLocaleData } from '@angular/common';
import localeIt from '@angular/common/locales/it';
import { LOCALE_ID, Provider } from '@angular/core';
import { Routes } from '@angular/router';
import { ELocale, LocaleConstant } from '@open-profiler/constants/locale.constant';
import { UI_LOCALE } from '@open-profiler/utils/ui-strings.util';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { PageComponent } from './pages/page/page.component';

// English dates come built in; Italian ones need their locale data.
registerLocaleData(localeIt);

/**
 * What a language route tells everything below it: the interface language, and the `LOCALE_ID`
 * that `DatePipe` and number formatting follow.
 */
const languageProviders = (locale: ELocale): Provider[] => [
  { provide: UI_LOCALE, useValue: locale },
  { provide: LOCALE_ID, useValue: LocaleConstant.ALL[locale].htmlLang },
];

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: PageComponent,
    providers: languageProviders(ELocale.En),
  },
  { path: 'it', component: PageComponent, providers: languageProviders(ELocale.It) },
  // A real address so the build prerenders it; `scripts/not-found-page.mjs` publishes it as `404.html`.
  { path: '404', component: NotFoundComponent },
  { path: '**', component: NotFoundComponent },
];
