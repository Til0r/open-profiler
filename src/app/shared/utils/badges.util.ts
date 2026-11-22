import { IconConstant } from '@open-profiler/constants/icon.constant';
import { environments } from '@open-profiler/env/environments';

/**
 * Resolves the image URL of an icon: a local asset when Simple Icons no longer serves it,
 * `undefined` when no icon exists (the badge then shows its label only), or the Simple Icons CDN.
 */
const resolveIconLink = (icon: string, color: string): string | undefined => {
  if (IconConstant.UNAVAILABLE.has(icon)) return undefined;
  return IconConstant.LOCAL[icon] ?? `${environments.simpleIcon}${icon}/${color}`;
};

/**
 * Path of the local, single-color logo for a skill icon name (`src/assets/skills`).
 * `reactiveX` becomes `reactivex` and `web3.js` becomes `web3dotjs`, as in Simple Icons.
 */
export const skillIconPath = (icon: string): string =>
  `/assets/skills/${icon.toLowerCase().replace('.', 'dot')}.svg`;

export const setLinkIcon = <T extends { icon: string }>(badges: T[], color: string): T[] =>
  badges.map((social) => ({
    ...social,
    link: resolveIconLink(social.icon, color),
  }));
