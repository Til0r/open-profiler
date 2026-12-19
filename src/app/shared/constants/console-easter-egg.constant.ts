/** Commands a curious visitor can type in the browser console. */
export enum EConsoleCommand {
  HIRE_ME = 'hireMe',
  SKILLS = 'skills',
  PROJECTS = 'projects',
  COFFEE = 'coffee',
}

/** Texts and styles of the console easter egg. */
export class ConsoleEasterEggConstant {
  public static readonly FALLBACK_PRIMARY = '#1ca955';

  /** One-line description of each command, shown in the hint list. */
  public static readonly HINTS: Readonly<Record<EConsoleCommand, string>> = {
    [EConsoleCommand.HIRE_ME]: 'how to reach me',
    [EConsoleCommand.SKILLS]: 'what I work with',
    [EConsoleCommand.PROJECTS]: 'things I have built',
    [EConsoleCommand.COFFEE]: 'fuel',
  };

  public static readonly COFFEE_ART = [
    '      ( (',
    '       ) )',
    '    ........',
    '    |      |]',
    '    \\      /',
    "     `----'",
  ].join('\n');

  public static readonly TEXT_STYLE = 'font:14px/1.7 system-ui,sans-serif';
  public static readonly MUTED_STYLE = 'font:13px/1.7 system-ui,sans-serif;color:#8a8a93';
  public static readonly CODE_STYLE = 'font:600 13px ui-monospace,Menlo,monospace';
  public static readonly ART_STYLE = 'font:12px/1.2 ui-monospace,Menlo,monospace;color:#b45309';

  /** Name badge: white on the primary color, large enough to stand out in a busy console. */
  public static pillStyle(primary: string): string {
    return `background:${primary};color:#fff;font:700 18px system-ui,sans-serif;padding:6px 14px;border-radius:8px`;
  }

  public static accentStyle(primary: string): string {
    return `color:${primary};font:600 13px ui-monospace,Menlo,monospace`;
  }
}
