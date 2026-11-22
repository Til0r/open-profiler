export class IconConstant {
  /**
   * Icons that Simple Icons no longer serves, loaded from local assets instead.
   * Local SVGs have a fixed fill color (white), so use them only on a colored background.
   */
  public static readonly LOCAL: Readonly<Record<string, string>> = {
    linkedin: './assets/icons/linkedin.svg',
  };

  /** Icons that exist nowhere in Simple Icons: the badge renders its label only. */
  public static readonly UNAVAILABLE: ReadonlySet<string> = new Set(['aem']);
}
