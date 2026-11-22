export class SocialLabelConstant {
  /**
   * Display names for the social and store links. Icons not listed here are labelled with the
   * name of the site they point to (see `socialLabel`).
   */
  public static readonly LABEL: Readonly<Record<string, string>> = {
    linkedin: 'LinkedIn',
    github: 'GitHub',
    gitlab: 'GitLab',
    medium: 'Medium',
    x: 'X',
    appstore: 'App Store',
    googleplay: 'Google Play',
    gitbook: 'GitBook',
    opensea: 'OpenSea',
    chromewebstore: 'Chrome Web Store',
  };
}
