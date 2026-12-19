import { EConsoleCommand } from '@open-profiler/constants/console-easter-egg.constant';
import { OpenProfilerModel } from '@open-profiler/models/open-profiler.model';
import { printConsoleEasterEgg } from './console-easter-egg.util';

describe('printConsoleEasterEgg', () => {
  const config = {
    banner: { name: 'Ada Lovelace', role: 'Engineer', city: 'London' },
    contact: { mail: 'ada@example.com', description: 'Write to me.' },
    badges: { backend: [{ label: 'Rust', icon: 'rust' }] },
    projects: [{ name: 'Engine', description: '', stack: ['Brass'] }],
  } as Partial<OpenProfilerModel>;

  const globals = globalThis as unknown as Record<string, unknown>;
  let log: jasmine.Spy;

  beforeEach(() => {
    // The page registers these commands too, so another spec may have left them behind.
    for (const command of Object.values(EConsoleCommand)) delete globals[command];
    log = spyOn(console, 'log');
    spyOn(console, 'table');
  });

  afterEach(() => {
    for (const command of Object.values(EConsoleCommand)) delete globals[command];
  });

  it('greets the visitor with the name from the config', () => {
    printConsoleEasterEgg(config);
    expect(log.calls.allArgs().flat().join(' ')).toContain('Ada Lovelace');
  });

  it('registers a command that returns the contact email', () => {
    printConsoleEasterEgg(config);
    const hireMe = globals[EConsoleCommand.HIRE_ME] as () => string;
    expect(hireMe()).toContain('Ada Lovelace');
    expect(log.calls.allArgs().flat().join(' ')).toContain('ada@example.com');
  });

  it('registers skills and projects only when the config has them', () => {
    printConsoleEasterEgg({ banner: config.banner });
    expect(globals[EConsoleCommand.SKILLS]).toBeUndefined();
    expect(globals[EConsoleCommand.PROJECTS]).toBeUndefined();
    expect(globals[EConsoleCommand.COFFEE]).toBeDefined();
  });

  it('prints nothing without a name', () => {
    printConsoleEasterEgg({});
    expect(log).not.toHaveBeenCalled();
  });
});
