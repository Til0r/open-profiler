/** Languages the site is published in. The first one is the default, served at `/`. */
export enum ELocale {
  En = 'en',
  It = 'it',
}

/** How one language appears on the web: its address, `lang` value and Open Graph locale. */
export interface ILocaleInfo {
  code: ELocale;
  /** Path of the page, with the trailing slash the site uses everywhere (`/` or `/it/`). */
  path: string;
  /** Value of `<html lang>` and of `hreflang`. */
  htmlLang: string;
  /** Value of `og:locale`. */
  ogLocale: string;
  /** Name of the language in that language, for the language switch. */
  nativeName: string;
}

export class LocaleConstant {
  public static readonly DEFAULT = ELocale.En;

  public static readonly ALL: Readonly<Record<ELocale, ILocaleInfo>> = {
    [ELocale.En]: {
      code: ELocale.En,
      path: '/',
      htmlLang: 'en',
      ogLocale: 'en_US',
      nativeName: 'English',
    },
    [ELocale.It]: {
      code: ELocale.It,
      path: '/it/',
      htmlLang: 'it',
      ogLocale: 'it_IT',
      nativeName: 'Italiano',
    },
  };

  /** The other language, which the language switch links to. */
  public static other(locale: ELocale): ILocaleInfo {
    return locale === ELocale.En ? LocaleConstant.ALL[ELocale.It] : LocaleConstant.ALL[ELocale.En];
  }
}
