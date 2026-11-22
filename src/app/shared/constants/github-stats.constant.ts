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
}
