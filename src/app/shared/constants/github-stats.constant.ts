/**
 * Background class per activity level (0 to 4) and per language rank. The class names are written
 * out in full so Tailwind can detect them.
 */
export class GithubStatsConstant {
  public static readonly LEVEL_CLASSES: readonly string[] = [
    'bg-rule',
    'bg-primary/25',
    'bg-primary/50',
    'bg-primary/75',
    'bg-primary',
  ];

  public static readonly LANGUAGE_CLASSES: readonly string[] = [
    'bg-primary',
    'bg-primary/75',
    'bg-primary/55',
    'bg-primary/40',
    'bg-primary/25',
  ];

  /** The visitor's browser asks GitHub at most this often; between asks it reuses the saved answer. */
  public static readonly CACHE_TTL_MS = 6 * 60 * 60 * 1000;

  /** Give up on a slow answer and keep the numbers the page was built with. */
  public static readonly REQUEST_TIMEOUT_MS = 8000;

  public static readonly CACHE_KEY_PREFIX = 'github-stats:';

  public static userUrl(username: string): string {
    return `https://api.github.com/users/${encodeURIComponent(username)}`;
  }

  public static reposUrl(username: string): string {
    return `${GithubStatsConstant.userUrl(username)}/repos?per_page=100&type=owner`;
  }

  /** The contribution calendar, which the GitHub REST API does not expose without a token. */
  public static calendarUrl(username: string): string {
    return `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`;
  }
}
