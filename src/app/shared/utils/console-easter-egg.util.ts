import {
  ConsoleEasterEggConstant as C,
  EConsoleCommand,
} from '@open-profiler/constants/console-easter-egg.constant';
import { OpenProfilerModel } from '@open-profiler/models/open-profiler.model';

/** Console commands attached to `globalThis`, kept as a typed record so no `any` is needed. */
type TConsoleCommands = Partial<Record<EConsoleCommand, () => string>>;

/**
 * Greets whoever opens the browser console and registers a few hidden commands (`hireMe()`,
 * `skills()`, `projects()`, `coffee()`). A command is only registered when the config has the data
 * behind it, and everything is read from the config, so forks get their own content.
 * Browser only: call it after checking the platform, never during prerender.
 */
export function printConsoleEasterEgg(config: Partial<OpenProfilerModel>): void {
  const name = config.banner?.name;
  if (!name) return;

  const primary = config.color?.primary ?? C.FALLBACK_PRIMARY;
  const { role } = config.banner ?? {};
  const commands = buildCommands(config, name, primary);

  console.log(`%c${name}`, C.pillStyle(primary));
  if (role) console.log(`%c${role}`, C.MUTED_STYLE);
  console.log('%cYou opened the console, so you read the source too. I like that.', C.TEXT_STYLE);

  const names = Object.keys(commands) as EConsoleCommand[];
  console.log('%cHidden commands, type one and press enter:', C.MUTED_STYLE);
  for (const command of names) {
    console.log(`%c  ${command}()%c  ${C.HINTS[command]}`, C.accentStyle(primary), C.MUTED_STYLE);
  }

  Object.assign(globalThis, commands);
}

function buildCommands(
  config: Partial<OpenProfilerModel>,
  name: string,
  primary: string,
): TConsoleCommands {
  const commands: TConsoleCommands = {};
  const { contact, badges, projects } = config;

  if (contact?.mail) {
    const mail = contact.mail;
    commands[EConsoleCommand.HIRE_ME] = () => {
      console.log(`%c✉  ${mail}`, C.accentStyle(primary));
      if (contact.description) console.log(`%c${contact.description}`, C.TEXT_STYLE);
      return `Write to ${name}.`;
    };
  }

  if (badges && Object.keys(badges).length) {
    commands[EConsoleCommand.SKILLS] = () => {
      console.table(
        Object.fromEntries(
          Object.entries(badges).map(([area, items]) => [
            area,
            { skills: items.map((item) => item.label).join(', ') },
          ]),
        ),
      );
      return 'The full list is in the Skills section.';
    };
  }

  if (projects?.length) {
    commands[EConsoleCommand.PROJECTS] = () => {
      console.table(
        projects.map(({ name: project, redirect, stack }) => ({
          project,
          stack: stack?.join(', ') ?? '',
          link: redirect ?? '',
        })),
      );
      return 'Links are in the table above.';
    };
  }

  commands[EConsoleCommand.COFFEE] = () => {
    console.log(`%c${C.COFFEE_ART}`, C.ART_STYLE);
    return 'Refilled. Back to work.';
  };

  return commands;
}
