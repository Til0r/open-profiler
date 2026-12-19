import { ELocale } from './locale.constant';

/** Ids of the page sections; they are also the anchors of the menu. */
export type TSectionId =
  | 'about'
  | 'education'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'contributions'
  | 'activity'
  | 'contact';

/** Every text the interface shows by itself. Content (bio, projects, jobs) lives in the config files. */
export interface IUiStrings {
  /** `Intl` locale for numbers and dates. */
  intlLocale: string;
  skipToContent: string;
  toggleDarkMode: string;
  /** Accessible name of the section menu. */
  sectionsNav: string;
  sections: Readonly<Record<TSectionId, string>>;
  sayHello: string;
  /** Label above the motto quotation. */
  motto: string;
  portraitAlt: (name: string) => string;
  builtWith: string;
  /** Shown instead of an end date for a role that is still going. */
  now: string;
  duration: { year: string; years: string; month: string; months: string };
  /** Read out after the name of a link that opens a new tab. */
  opensInNewTab: string;
  contact: { copyAddress: string; addressCopied: string; copiedAnnouncement: string };
  contributions: {
    mergedPullRequests: (count: string, raw: number) => string;
    stars: (count: string, raw: number) => string;
  };
  githubStats: {
    contributionsLastYear: string;
    publicRepositories: string;
    starsReceived: string;
    yearsOnGithub: (since: number) => string;
    summary: (count: string) => string;
    noContributions: (date: string) => string;
    contributionsOn: (count: string, raw: number, date: string) => string;
    less: string;
    more: string;
  };
}

const EN: IUiStrings = {
  intlLocale: 'en-US',
  skipToContent: 'Skip to content',
  toggleDarkMode: 'Toggle dark mode',
  sectionsNav: 'Sections',
  sections: {
    about: 'About',
    education: 'Education',
    skills: 'Skills',
    experience: 'Experience',
    projects: 'Projects',
    contributions: 'Contributions',
    activity: 'Activity',
    contact: 'Contact',
  },
  sayHello: 'Say hello',
  motto: 'My motto',
  portraitAlt: (name) => `${name} portrait`,
  builtWith: 'Built with',
  now: 'Now',
  duration: { year: 'yr', years: 'yrs', month: 'mo', months: 'mos' },
  opensInNewTab: '(opens in a new tab)',
  contact: {
    copyAddress: 'Copy address',
    addressCopied: 'Address copied',
    copiedAnnouncement: 'Email address copied to clipboard',
  },
  contributions: {
    mergedPullRequests: (count, raw) => `${count} merged pull request${raw === 1 ? '' : 's'}`,
    stars: (count, raw) => `${count} star${raw === 1 ? '' : 's'}`,
  },
  githubStats: {
    contributionsLastYear: 'Contributions, last 12 months',
    publicRepositories: 'Public repositories',
    starsReceived: 'Stars received',
    yearsOnGithub: (since) => `Years on GitHub, since ${since}`,
    summary: (count) =>
      `${count} GitHub contributions in the last twelve months, shown as a calendar heatmap.`,
    noContributions: (date) => `No contributions on ${date}`,
    contributionsOn: (count, raw, date) =>
      `${count} contribution${raw === 1 ? '' : 's'} on ${date}`,
    less: 'Less',
    more: 'More',
  },
};

const IT: IUiStrings = {
  intlLocale: 'it-IT',
  skipToContent: 'Vai al contenuto',
  toggleDarkMode: 'Attiva o disattiva la modalità scura',
  sectionsNav: 'Sezioni',
  sections: {
    about: 'Chi sono',
    education: 'Formazione',
    skills: 'Competenze',
    experience: 'Esperienza',
    projects: 'Progetti',
    contributions: 'Contributi',
    activity: 'Attività',
    contact: 'Contatti',
  },
  sayHello: 'Scrivimi',
  motto: 'Il mio motto',
  portraitAlt: (name) => `Ritratto di ${name}`,
  builtWith: 'Realizzato con',
  now: 'Presente',
  duration: { year: 'anno', years: 'anni', month: 'mese', months: 'mesi' },
  opensInNewTab: '(si apre in una nuova scheda)',
  contact: {
    copyAddress: 'Copia indirizzo',
    addressCopied: 'Indirizzo copiato',
    copiedAnnouncement: 'Indirizzo email copiato negli appunti',
  },
  contributions: {
    mergedPullRequests: (count, raw) => `${count} pull request integrat${raw === 1 ? 'a' : 'e'}`,
    stars: (count, raw) => `${count} stell${raw === 1 ? 'a' : 'e'}`,
  },
  githubStats: {
    contributionsLastYear: 'Contributi, ultimi 12 mesi',
    publicRepositories: 'Repository pubblici',
    starsReceived: 'Stelle ricevute',
    yearsOnGithub: (since) => `Anni su GitHub, dal ${since}`,
    summary: (count) =>
      `${count} contributi su GitHub negli ultimi dodici mesi, mostrati come calendario di attività.`,
    noContributions: (date) => `Nessun contributo il ${date}`,
    contributionsOn: (count, raw, date) => `${count} contribut${raw === 1 ? 'o' : 'i'} il ${date}`,
    less: 'Meno',
    more: 'Più',
  },
};

export class UiStringsConstant {
  public static readonly ALL: Readonly<Record<ELocale, IUiStrings>> = {
    [ELocale.En]: EN,
    [ELocale.It]: IT,
  };
}
